import { getNode } from '../graph/loader';
import { RouteFilter } from './types';

const SINK_KINDS = ['rds'];

export const publicStart: RouteFilter = {
  name: 'publicStart',
  description: 'Starts in a public service',
  matches: (route) => getNode(route[0]).publicExposed === true,
};

export const endsInSink: RouteFilter = {
  name: 'endsInSink',
  description: 'Ends in a sink (rds)',
  matches: (route) => SINK_KINDS.includes(getNode(route[route.length - 1]).kind),
};

export const hasVulnerability: RouteFilter = {
  name: 'hasVulnerability',
  description: 'Has a vulnerability in one of the nodes',
  matches: (route) => route.some((name) => (getNode(name).vulnerabilities?.length ?? 0) > 0),
};
