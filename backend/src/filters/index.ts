import { RouteFilter } from './types';
import { publicStart, endsInSink, hasVulnerability } from './filters';

// To add a filter: define a RouteFilter in filters.ts and add it to this list.
const allFilters: RouteFilter[] = [publicStart, endsInSink, hasVulnerability];

export const filterRegistry = new Map(allFilters.map((filter) => [filter.name, filter]));
