import path from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = path.dirname(fileURLToPath(import.meta.url));

export default {
    mode: 'production',
    entry: './src.js',
    output: {
        path: path.resolve(directory, 'dist'),
        filename: 'bundle.js',
    },
};
