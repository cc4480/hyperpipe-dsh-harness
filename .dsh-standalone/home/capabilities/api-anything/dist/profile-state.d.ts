/**
 * Whether the profile may hold a sign-in on one of the hosts' sites (any site when there are none): a
 * cookie whose name is not known to be anonymous (`mayCarryAccount`), even an expired or empty one, since
 * values are never read; or a profile it cannot read.
 */
export declare function profileSignedIn(hosts: string[], loginCookies?: string[], guest?: string[]): boolean;
