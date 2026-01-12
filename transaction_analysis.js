#!/usr/bin/env node

import csv from 'csv-parser';
import { createReadStream } from 'fs';
const results = [];

createReadStream('data.csv')
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', () => {
        console.log(results);
    });