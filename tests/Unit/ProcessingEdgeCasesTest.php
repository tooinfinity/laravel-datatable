<?php

declare(strict_types=1);

use Illuminate\Database\ConnectionInterface;
use Illuminate\Database\Query\Builder as QueryBuilder;
use Illuminate\Database\Query\Expression;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use TooInfinity\LaravelDataTable\Column;
use TooInfinity\LaravelDataTable\Exceptions\DuplicateColumnException;
use TooInfinity\LaravelDataTable\Exceptions\InvalidColumnException;
use TooInfinity\LaravelDataTable\Exceptions\InvalidFilterException;
use TooInfinity\LaravelDataTable\Exceptions\InvalidSortException;
use TooInfinity\LaravelDataTable\Processing\Applicators\FilterApplier;
use TooInfinity\LaravelDataTable\Processing\Applicators\SearchApplier;
use TooInfinity\LaravelDataTable\Processing\Applicators\SortApplier;
use TooInfinity\LaravelDataTable\Processing\ColumnRegistry;
use TooInfinity\LaravelDataTable\Processing\Projection;
use TooInfinity\LaravelDataTable\Processing\RelationResolver;
use TooInfinity\LaravelDataTable\Processing\StableOrdering;
use TooInfinity\LaravelDataTable\Processing\TableColumns;
use TooInfinity\LaravelDataTable\Processing\ValueComputer;
use Workbench\App\Models\User;

it('validates column registry duplicates, lookups, and relation response keys', function (): void {
    expect(fn (): ColumnRegistry => new ColumnRegistry([Column::make('name'), Column::make('name')]))
        ->toThrow(DuplicateColumnException::class)
        ->and(fn (): Column => (new ColumnRegistry([]))->find('missing'))
        ->toThrow(InvalidColumnException::class);

    $registry = new ColumnRegistry([], ['profile.name']);
    $query = DB::table('users');
    $registry->applyColumnFields($query, new TableColumns);

    expect($query->columns)->toBeNull();
});

it('rejects using relation helpers without a relation-backed column', function (): void {
    expect(fn (): string => (new RelationResolver)->relationName(Column::make('name')))
        ->toThrow(InvalidColumnException::class);
});

it('returns null for unresolved computed relation values', function (): void {
    $computer = new ValueComputer(new ColumnRegistry([]), new RelationResolver);
    $model = new User;

    expect($computer->resolveValue(Column::make('plain'), new stdClass, null))->toBeNull()
        ->and($computer->resolveValue(Column::make('team_name')->relation('team', 'name'), $model, 'name'))->toBeNull();

    $model->setRelation('team', 'not a model');

    expect($computer->resolveValue(Column::make('team_name')->relation('team', 'name'), $model, 'name'))->toBeNull();
});

it('handles multi-select filter edge values and select value normalization', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $search = new SearchApplier($registry, $relations);
    $applier = new FilterApplier($registry, $relations, $search);
    $query = DB::table('users');

    expect(fn () => $applier->applyFilterToColumn($query, Column::make('status')->filterType('multi_select'), 'status', 'active'))
        ->toThrow(InvalidFilterException::class);

    $applier->applyFilterToColumn($query, Column::make('status')->filterType('multi_select'), 'status', []);
    expect($query->wheres ?? [])->toBeEmpty();

    $column = Column::make('status')->filterType('select')->filterOptions([
        ['value' => 2, 'label' => 'Two'],
    ]);
    $applier->applyFilterToColumn($query, $column, 'status', '2');
    expect($query->wheres[0]['value'])->toBe(2);

    $floatQuery = DB::table('users');
    $applier->applyFilterToColumn($floatQuery, $column, 'status', 2.0);
    expect($floatQuery->wheres[0]['value'])->toBe(2);
});

it('applies date-range filter bounds from an associative array value', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $search = new SearchApplier($registry, $relations);
    $applier = new FilterApplier($registry, $relations, $search);

    // Both bounds: date-only upper bound is normalized to the exclusive start
    // of the following day and compared with `<`, so a row dated the day
    // after the selected end date is excluded.
    $query = DB::table('users');
    $applier->applyFilterToColumn(
        $query,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '2026-01-01', 'to' => '2026-01-31'],
    );
    expect($query->wheres)->toHaveCount(2);
    expect($query->wheres[0]['type'])->toBe('Basic');
    expect($query->wheres[0]['operator'])->toBe('>=');
    expect($query->wheres[0]['column'])->toBe('created_at');
    expect($query->wheres[0]['value'])->toBe('2026-01-01');
    expect($query->wheres[1]['type'])->toBe('Basic');
    expect($query->wheres[1]['operator'])->toBe('<');
    expect($query->wheres[1]['column'])->toBe('created_at');
    expect($query->wheres[1]['value'])->toBe('2026-02-01');
    expect($query->getBindings())->toBe(['2026-01-01', '2026-02-01']);

    // From only: >= constraint.
    $fromQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $fromQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '2026-01-01', 'to' => ''],
    );
    expect($fromQuery->wheres)->toHaveCount(1);
    expect($fromQuery->wheres[0]['type'])->toBe('Basic');
    expect($fromQuery->wheres[0]['operator'])->toBe('>=');
    expect($fromQuery->wheres[0]['column'])->toBe('created_at');
    expect($fromQuery->wheres[0]['value'])->toBe('2026-01-01');
    expect($fromQuery->getBindings())->toBe(['2026-01-01']);

    // To only: date-only upper bound is normalized to the exclusive start of
    // the following day and compared with `<`.
    $toQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $toQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '', 'to' => '2026-01-31'],
    );
    expect($toQuery->wheres)->toHaveCount(1);
    expect($toQuery->wheres[0]['type'])->toBe('Basic');
    expect($toQuery->wheres[0]['operator'])->toBe('<');
    expect($toQuery->wheres[0]['column'])->toBe('created_at');
    expect($toQuery->wheres[0]['value'])->toBe('2026-02-01');
    expect($toQuery->getBindings())->toBe(['2026-02-01']);

    // Explicit timestamp bounds are not date-only, so both are compared
    // inclusively with whereBetween and are not advanced to the next day.
    $timestampQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $timestampQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '2026-01-01 00:00:00', 'to' => '2026-01-31 23:59:59'],
    );
    expect($timestampQuery->wheres)->toHaveCount(1);
    expect($timestampQuery->wheres[0]['type'])->toBe('between');
    expect($timestampQuery->wheres[0]['values'])->toBe(['2026-01-01 00:00:00', '2026-01-31 23:59:59']);

    // To only, explicit timestamp bound: not date-only, so compared
    // inclusively with `<=` rather than advanced to the next day.
    $timestampToQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $timestampToQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '', 'to' => '2026-01-31 23:59:59'],
    );
    expect($timestampToQuery->wheres)->toHaveCount(1);
    expect($timestampToQuery->wheres[0]['type'])->toBe('Basic');
    expect($timestampToQuery->wheres[0]['operator'])->toBe('<=');
    expect($timestampToQuery->wheres[0]['value'])->toBe('2026-01-31 23:59:59');

    // Empty bounds: no constraint.
    $emptyQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $emptyQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '', 'to' => ''],
    );
    expect($emptyQuery->wheres ?? [])->toBeEmpty();

    // A null bound (rather than a missing key) is treated the same as a
    // missing one.
    $nullBoundQuery = DB::table('users');
    $applier->applyFilterToColumn(
        $nullBoundQuery,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '2026-01-01', 'to' => null],
    );
    expect($nullBoundQuery->wheres)->toHaveCount(1);
    expect($nullBoundQuery->wheres[0]['operator'])->toBe('>=');

    // A malformed upper bound that cannot be parsed as a date is a request
    // validation error, not a server error.
    expect(fn () => $applier->applyFilterToColumn(
        DB::table('users'),
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        ['from' => '', 'to' => 'not-a-date'],
    ))->toThrow(InvalidFilterException::class);
});

it('applies date-range filter bounds from a JSON-encoded string value', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $search = new SearchApplier($registry, $relations);
    $applier = new FilterApplier($registry, $relations, $search);

    $query = DB::table('users');
    $applier->applyFilterToColumn(
        $query,
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        '{"from":"2026-01-01","to":"2026-01-31"}',
    );
    expect($query->wheres)->toHaveCount(2);
    expect($query->wheres[0]['operator'])->toBe('>=');
    expect($query->wheres[0]['value'])->toBe('2026-01-01');
    expect($query->wheres[1]['operator'])->toBe('<');
    expect($query->wheres[1]['value'])->toBe('2026-02-01');
    expect($query->getBindings())->toBe(['2026-01-01', '2026-02-01']);

    // An invalid JSON string (e.g. truncated by a request-size limit) must
    // not silently resolve to a successful, unfiltered query.
    expect(fn () => $applier->applyFilterToColumn(
        DB::table('users'),
        Column::make('created_at')->filterType('date-range'),
        'created_at',
        '{"from":"2026-01-01","to":"2026-01-',
    ))->toThrow(InvalidFilterException::class);
});

it('skips the relation-existence constraint for an empty date-range filter on a relation-backed column', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $search = new SearchApplier($registry, $relations);
    $applier = new FilterApplier($registry, $relations, $search);

    $column = Column::make('team_created_at')->relation('team', 'created_at')->filterType('date-range');

    // Both bounds empty (associative array): no relation constraint.
    $query = DB::table('users');
    $applier->applyFilter($query, $column, ['from' => '', 'to' => '']);
    expect($query->wheres ?? [])->toBeEmpty();

    // Both bounds empty, one bound null instead of an empty string: still no
    // relation constraint, since a null bound is normalized the same as a
    // missing or empty one.
    $nullBoundQuery = DB::table('users');
    $applier->applyFilter($nullBoundQuery, $column, ['from' => '', 'to' => null]);
    expect($nullBoundQuery->wheres ?? [])->toBeEmpty();

    // Both bounds empty (JSON-encoded string): no relation constraint.
    $jsonQuery = DB::table('users');
    $applier->applyFilter($jsonQuery, $column, '{"from":"","to":""}');
    expect($jsonQuery->wheres ?? [])->toBeEmpty();
});

it('does not treat malformed JSON as an empty date-range filter in the applyFilter early-exit guard', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $search = new SearchApplier($registry, $relations);
    $applier = new FilterApplier($registry, $relations, $search);

    // Malformed JSON cannot be judged empty by applyFilter()'s early-exit
    // guard, so it falls through to the real decode in applyFilterToColumn(),
    // which throws instead of silently producing a successful unfiltered
    // query. Uses a non-relation column so the assertion isolates the guard
    // itself from relation dispatch.
    expect(fn () => $applier->applyFilter(
        DB::table('users'),
        Column::make('created_at')->filterType('date-range'),
        '{"from":"2026-01-01","to":"2026-01-',
    ))->toThrow(InvalidFilterException::class);
});

it('rejects malformed configured select option values', function (): void {
    $relations = new RelationResolver;
    $applier = new FilterApplier(new ColumnRegistry([]), $relations, new SearchApplier(new ColumnRegistry([]), $relations));
    $nonScalar = new class implements Stringable
    {
        public function __toString(): string
        {
            return 'approved';
        }
    };

    /** @var array<int, array{value: int|string, label: string}> $options */
    $options = [['value' => $nonScalar, 'label' => 'Approved']];
    $column = new Column(name: 'status', label: 'Status', filterType: 'multi_select', filterOptions: $options);

    expect(fn () => $applier->applyFilterToColumn(DB::table('users'), $column, 'status', ['approved']))
        ->toThrow(InvalidFilterException::class);
});

it('normalizes and rejects sort directions with request-specific exceptions', function (): void {
    $registry = new ColumnRegistry([]);
    $relations = new RelationResolver;
    $applier = new SortApplier($registry, $relations, new StableOrdering(new Projection, new TableColumns));

    expect($applier->normalizeDirection('ASC'))->toBe('asc')
        ->and($applier->normalizeDirection('DESC'))->toBe('desc')
        ->and(fn (): string => $applier->normalizeDirection('sideways'))->toThrow(InvalidSortException::class)
        ->and(fn (): string => $applier->normalizeDirection('sideways', forRequest: true))->toThrow(InvalidSortException::class);
});

it('selects the case-insensitive LIKE operator for PostgreSQL connections', function (): void {
    $connection = DB::build([
        'driver' => 'pgsql',
        'database' => 'unused_for_operator_test',
        'prefix' => '',
        'prefix_indexes' => true,
        'search_path' => 'public',
        'sslmode' => 'prefer',
    ]);
    $query = new QueryBuilder($connection, $connection->getQueryGrammar(), $connection->getPostProcessor());
    $relations = new RelationResolver;
    $applier = new SearchApplier(new ColumnRegistry([]), $relations);

    expect($applier->likeOperator($query))->toBe('ilike');
});

it('rejects connections without a schema builder', function (): void {
    $connection = new class implements ConnectionInterface
    {
        public function table($table, $as = null): mixed {}

        public function raw($value): mixed {}

        public function selectOne($query, $bindings = [], $useReadPdo = true): mixed {}

        public function scalar($query, $bindings = [], $useReadPdo = true): mixed {}

        public function select($query, $bindings = [], $useReadPdo = true, array $fetchUsing = []): mixed {}

        public function cursor($query, $bindings = [], $useReadPdo = true, array $fetchUsing = []): mixed {}

        public function insert($query, $bindings = []): mixed {}

        public function update($query, $bindings = []): mixed {}

        public function delete($query, $bindings = []): mixed {}

        public function statement($query, $bindings = []): mixed {}

        public function affectingStatement($query, $bindings = []): mixed {}

        public function unprepared($query): mixed {}

        public function prepareBindings(array $bindings): mixed {}

        public function transaction(Closure $callback, $attempts = 1): mixed {}

        public function beginTransaction(): mixed {}

        public function commit(): mixed {}

        public function rollBack(): mixed {}

        public function transactionLevel(): mixed {}

        public function pretend(Closure $callback): mixed {}

        public function getDatabaseName(): mixed {}
    };

    expect(fn (): bool => (new TableColumns)->hasColumn($connection, 'users', 'id'))
        ->toThrow(BadMethodCallException::class, 'does not provide a schema builder');
});

it('uses custom connection schema builders and rejects invalid schema listings', function (): void {
    $connection = Mockery::mock(ConnectionInterface::class);
    $connection->shouldReceive('getSchemaBuilder')->once()->andReturn(new stdClass);

    expect(fn (): bool => (new TableColumns)->hasColumn($connection, 'users', 'id'))
        ->toThrow(BadMethodCallException::class, 'schema builder does not provide column listings');

    $validListingBuilder = new class
    {
        public function getColumnListing(string $table): array
        {
            return ['id'];
        }
    };
    $connection = Mockery::mock(ConnectionInterface::class);
    $connection->shouldReceive('getSchemaBuilder')->once()->andReturn($validListingBuilder);
    expect((new TableColumns)->hasColumn($connection, 'users', 'id'))->toBeTrue();

    $invalidListingBuilder = new class
    {
        public function getColumnListing(string $table): mixed
        {
            return 'not-an-array';
        }
    };
    $connection = Mockery::mock(ConnectionInterface::class);
    $connection->shouldReceive('getSchemaBuilder')->once()->andReturn($invalidListingBuilder);

    expect(fn (): bool => (new TableColumns)->hasColumn($connection, 'users', 'id'))
        ->toThrow(UnexpectedValueException::class, 'must be an array');

    $invalidColumnBuilder = new class
    {
        public function getColumnListing(string $table): array
        {
            return ['id', 42];
        }
    };
    $connection = Mockery::mock(ConnectionInterface::class);
    $connection->shouldReceive('getSchemaBuilder')->once()->andReturn($invalidColumnBuilder);

    expect(fn (): bool => (new TableColumns)->hasColumn($connection, 'users', 'id'))
        ->toThrow(UnexpectedValueException::class, 'column names must be strings');
});

it('returns null from stable ordering when query sources cannot expose a row key', function (): void {
    Schema::create('stable_ordering_without_id', function ($table): void {
        $table->string('name');
    });

    try {
        $ordering = new StableOrdering(new Projection, new TableColumns);
        $query = DB::table('stable_ordering_without_id');
        $ordering->apply($query);

        expect($query->orders ?? [])->toBeEmpty();

        $expressionQuery = DB::table('users');
        $expressionQuery->from = new Expression('users');
        $ordering->apply($expressionQuery);
        expect($expressionQuery->orders ?? [])->toBeEmpty();

        $eloquentQuery = User::query();
        $eloquentQuery->getQuery()->from = new Expression('users');
        $ordering->apply($eloquentQuery);
        expect($eloquentQuery->getQuery()->orders ?? [])->toBeEmpty();

        $method = new ReflectionMethod(StableOrdering::class, 'keyIsAvailable');
        expect($method->invoke($ordering, $expressionQuery, $expressionQuery, 'id', 'users'))->toBeFalse();
    } finally {
        Schema::dropIfExists('stable_ordering_without_id');
    }
});
