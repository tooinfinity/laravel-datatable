<?php

declare(strict_types=1);

namespace TooInfinity\LaravelDataTable\Processing\Applicators;

use Closure;
use DateMalformedStringException;
use DateTimeImmutable;
use Illuminate\Database\Eloquent\Builder as EloquentBuilder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Query\Builder as QueryBuilder;
use TooInfinity\LaravelDataTable\Column;
use TooInfinity\LaravelDataTable\DataTableRequest;
use TooInfinity\LaravelDataTable\Exceptions\InvalidFilterException;
use TooInfinity\LaravelDataTable\Processing\ColumnRegistry;
use TooInfinity\LaravelDataTable\Processing\RelationResolver;

/**
 * Applies request filters to database queries.
 *
 * @internal
 */
final readonly class FilterApplier
{
    public function __construct(
        private ColumnRegistry $registry,
        private RelationResolver $relations,
        private SearchApplier $searchApplier,
    ) {}

    /**
     * @template TModel of Model
     *
     * @param  EloquentBuilder<TModel>|QueryBuilder  $query
     */
    public function apply(EloquentBuilder|QueryBuilder $query, DataTableRequest $request): void
    {
        foreach ($request->filters->all() as $filter) {
            $column = $this->registry->find($filter->column);

            if (! $column->filterable) {
                throw InvalidFilterException::notAllowed($filter->column)->forRequest();
            }

            $this->applyFilter($query, $column, $filter->value);
        }
    }

    /**
     * @template TModel of Model
     *
     * @param  EloquentBuilder<TModel>|QueryBuilder  $query
     */
    public function applyFilter(EloquentBuilder|QueryBuilder $query, Column $column, mixed $value): void
    {
        if ($column->filterUsing instanceof Closure) {
            ($column->filterUsing)($query, $value);

            return;
        }

        // multi_select: an empty selection adds no constraint. Handle here so
        // relation-backed columns do not still emit a has() existence
        // constraint for an empty selection.
        if ($column->filterType === 'multi_select' && $value === []) {
            return;
        }

        // date_range: an empty range adds no constraint. Handle before
        // relation dispatch so relation-backed columns do not still emit a
        // has() existence constraint for an empty range (the empty
        // multi_select path does the same). Read each bound independently,
        // normalizing a missing or null bound to '', so a lone `from` or `to`
        // bound is still recognized as non-empty and a null opposite bound
        // does not defeat this check.
        if ($column->filterType === 'date-range') {
            $range = $value;
            $decodeFailed = false;
            if (is_string($range)) {
                $decoded = json_decode($range, true);
                if ($decoded === null && json_last_error() !== JSON_ERROR_NONE) {
                    // Malformed JSON cannot be judged empty here. Fall through
                    // so the real decode in applyFilterToColumn() throws
                    // instead of this guard silently treating it as a
                    // successful unfiltered query.
                    $decodeFailed = true;
                }
                $range = is_array($decoded) ? $decoded : [];
            }
            if (! $decodeFailed) {
                $from = is_array($range) && isset($range['from']) && is_string($range['from']) ? $range['from'] : '';
                $to = is_array($range) && isset($range['to']) && is_string($range['to']) ? $range['to'] : '';
                if ($from === '' && $to === '') {
                    return;
                }
            }
        }

        if ($column->relation !== null) {
            $this->applyRelationFilter($query, $column, $value);

            return;
        }

        $this->applyFilterToColumn($query, $column, $this->registry->fieldExpression($column), $value);
    }

    /**
     * @template TQueryModel of Model
     *
     * @param  EloquentBuilder<TQueryModel>|QueryBuilder  $query
     */
    public function applyFilterToColumn(
        EloquentBuilder|QueryBuilder $query,
        Column $column,
        string $target,
        mixed $value,
    ): void {
        // multi_select: an array of configured options, applied with whereIn().
        // An empty selection means no active filter (no constraint is added).
        if ($column->filterType === 'multi_select') {
            if (! is_array($value)) {
                throw InvalidFilterException::invalidValue($column->name, $value)->forRequest();
            }

            // Empty selection means no active filter.
            if ($value === []) {
                return;
            }

            // Reject nested arrays and non-scalar values before option
            // validation, reusing the same rejection reasons as sanitization.
            if (! array_is_list($value)) {
                throw InvalidFilterException::invalidValue($column->name, 'Nested arrays are not allowed')->forRequest();
            }

            foreach ($value as $item) {
                if (is_array($item)) {
                    throw InvalidFilterException::invalidValue($column->name, 'Nested arrays are not allowed')->forRequest();
                }
                if (! is_scalar($item) && $item !== null) {
                    throw InvalidFilterException::invalidValue($column->name, 'Filter values must be scalar or null')->forRequest();
                }
            }

            if ($column->filterOptions === []) {
                throw InvalidFilterException::invalidValue($column->name, 'No filter options configured for multi_select filter')->forRequest();
            }

            // Validate every submitted value against the configured options.
            $canonicalValues = [];
            foreach ($value as $item) {
                $canonical = $this->resolveSelectValue($item, $column->filterOptions);
                if ($canonical === null) {
                    $itemString = is_string($item) ? $item : json_encode($item);
                    throw InvalidFilterException::invalidValue($column->name, "Value '{$itemString}' is not in allowed options")->forRequest();
                }
                if (! is_scalar($canonical)) {
                    throw InvalidFilterException::invalidValue($column->name, json_encode($canonical))->forRequest();
                }
                $canonicalValues[] = $canonical;
            }
            $value = $canonicalValues;

            // Normalize duplicate values without changing filtering semantics.
            // Use strict comparison so distinct values such as null and an
            // empty string are preserved while repeated identical values collapse.
            $deduplicated = [];
            foreach ($value as $item) {
                $isDuplicate = false;
                foreach ($deduplicated as $existing) {
                    if ($existing === $item) {
                        $isDuplicate = true;
                        break;
                    }
                }
                if (! $isDuplicate) {
                    $deduplicated[] = $item;
                }
            }
            $value = $deduplicated;

            $query->whereIn($target, $value);

            return;
        }

        // date_range: apply from/to bounds on the column. Handle before the
        // generic array/scalar branches so a JSON-encoded or associative range
        // value is not misinterpreted as a whereIn or equality constraint.
        if ($column->filterType === 'date-range') {
            $range = $value;
            if (is_string($range)) {
                $decoded = json_decode($range, true);
                if ($decoded === null && json_last_error() !== JSON_ERROR_NONE) {
                    // A truncated or otherwise invalid JSON range cannot be
                    // decoded. Do not convert transport truncation into a
                    // successful unfiltered query.
                    throw InvalidFilterException::invalidValue($column->name, 'Invalid date-range filter value')->forRequest();
                }
                $range = is_array($decoded) ? $decoded : [];
            }
            // Read each bound independently so a lone `from` or `to` (or a
            // null opposite bound) is still applied.
            $from = is_array($range) && isset($range['from']) && is_string($range['from']) ? $range['from'] : '';
            $to = is_array($range) && isset($range['to']) && is_string($range['to']) ? $range['to'] : '';

            if ($from === '' && $to === '') {
                // An empty range adds no constraint.
                return;
            }

            // Date-only upper bounds (e.g. type="date" input) are inclusive of
            // the selected day only up to midnight. Normalize to the exclusive
            // start of the following day and compare with `<` so the entire
            // selected end date is covered without also matching the day
            // after; keep the lower bound inclusive. Explicit timestamp
            // bounds are left as-is and compared inclusively with `<=`.
            $isDateOnlyTo = $to !== '' && str_contains($to, 'T') === false && str_contains($to, ' ') === false;
            $normalizedTo = $to;
            if ($isDateOnlyTo) {
                try {
                    $normalizedTo = (new DateTimeImmutable($to))->modify('+1 day')->format('Y-m-d');
                } catch (DateMalformedStringException) {
                    throw InvalidFilterException::invalidValue($column->name, 'Invalid date-range filter value')->forRequest();
                }
            }

            if ($from !== '' && $to !== '') {
                if ($isDateOnlyTo) {
                    $query->where($target, '>=', $from)->where($target, '<', $normalizedTo);
                } else {
                    $query->whereBetween($target, [$from, $normalizedTo]);
                }

                return;
            }

            if ($from !== '') {
                $query->where($target, '>=', $from);

                return;
            }

            // Only the `to` bound can be non-empty here: the empty-range case
            // returned above, and the both-bounds and from-only cases
            // returned above.
            if ($isDateOnlyTo) {
                $query->where($target, '<', $normalizedTo);
            } else {
                $query->where($target, '<=', $normalizedTo);
            }

            return;
        }

        // Handle array values - use whereIn for multi-value filtering
        if (is_array($value)) {
            // For select filter type, validate against allowed options
            if ($column->filterType === 'select' && $column->filterOptions !== []) {
                $canonicalValues = [];
                foreach ($value as $item) {
                    $canonical = $this->resolveSelectValue($item, $column->filterOptions);
                    if ($canonical === null) {
                        $itemString = is_string($item) ? $item : json_encode($item);
                        throw InvalidFilterException::invalidValue($column->name, "Value '{$itemString}' is not in allowed options")->forRequest();
                    }
                    $canonicalValues[] = $canonical;
                }
                $value = $canonicalValues;
            }

            // Empty array means no results
            if ($value === []) {
                $query->whereRaw('1 = 0');

                return;
            }

            $query->whereIn($target, $value);

            return;
        }

        // Validate select membership before the generic operator branches so
        // disallowed scalar values (e.g. "*", "true", "null", "not_null")
        // produce a validation error instead of a query constraint.
        if (
            $column->filterType === 'select'
            && $column->filterOptions !== []
            && is_scalar($value)
        ) {
            $canonical = $this->resolveSelectValue($value, $column->filterOptions);

            if ($canonical === null) {
                throw InvalidFilterException::invalidValue($column->name, $value)->forRequest();
            }

            $value = $canonical;
        }

        // Handle boolean string values ("true"/"false"/"1"/"0") only for columns
        // that explicitly opt in with filterType('boolean'). For every other
        // column these are ordinary literal string values, so a string column can
        // still match the exact values "0", "1", "true" and "false".
        if (is_string($value) && $column->filterType === 'boolean') {
            $lowerValue = strtolower($value);
            if (in_array($lowerValue, ['true', '1'], true)) {
                $query->where($target, true);

                return;
            }
            if (in_array($lowerValue, ['false', '0'], true)) {
                $query->where($target, false);

                return;
            }
        }

        if (is_bool($value)) {
            $query->where($target, $value);

            return;
        }

        if ($value === 'null' || $value === 'NULL') {
            $query->whereNull($target);

            return;
        }

        if ($value === 'not_null' || $value === 'NOT_NULL') {
            $query->whereNotNull($target);

            return;
        }

        if (is_string($value) && str_contains($value, '*')) {
            $pattern = $this->searchApplier->escapeLikeValue($value, allowWildcards: true);

            $this->searchApplier->applyLike($query, $target, $pattern);

            return;
        }

        $query->where($target, $value);
    }

    /**
     * @template TQueryModel of Model
     *
     * @param  EloquentBuilder<TQueryModel>|QueryBuilder  $query
     */
    public function applyRelationFilter(
        EloquentBuilder|QueryBuilder $query,
        Column $column,
        mixed $value,
    ): void {
        $resolved = $this->relations->resolve($query, $column);

        $resolved['eloquent']->has($this->relations->relationName($column), '>=', 1, 'and', function (EloquentBuilder $related) use ($column, $resolved, $value): void {
            $this->applyFilterToColumn($related, $column, $resolved['link']->relatedColumn, $value);
        });
    }

    /**
     * Resolve a submitted filter value against the allowed select options'
     * wire representations, returning the canonical option value when a match
     * is found (e.g. the string `"2"` matches the integer option `2`).
     *
     * @param  array<int, array{value: int|string, label: string}>  $options
     * @return mixed|null The canonical option value, or null when no match exists.
     */
    private function resolveSelectValue(mixed $value, array $options): mixed
    {
        $allowedValues = array_column($options, 'value');

        if (in_array($value, $allowedValues, true)) {
            return $value;
        }

        foreach ($allowedValues as $allowed) {
            $allowedString = (string) $allowed;

            if (is_string($value) && $value === $allowedString) {
                return $allowed;
            }

            if (is_int($value) || is_float($value)) {
                if ((string) $value === $allowedString) {
                    return $allowed;
                }
            }
        }

        return null;
    }
}
