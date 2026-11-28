import { Route } from '../graph/types';

export interface RouteFilter {
  name: string;
  description: string;
  matches: (route: Route) => boolean;
}
