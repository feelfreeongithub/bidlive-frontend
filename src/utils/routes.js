// Which roles can open which pages (same rules as App.jsx)
const PROTECTED_ROUTES = [
  { prefix: "/sell", roles: ["seller"] },
  { prefix: "/my/auctions", roles: ["seller"] },
  { prefix: "/my/bids", roles: ["bidder"] },
  { prefix: "/my/won", roles: ["bidder"] },
  { prefix: "/admin", roles: ["admin"] },
];

// Where each role lands after login when there's nowhere better to go
export const ROLE_HOME = {
  bidder: "/",
  seller: "/my/auctions",
  admin: "/admin",
};

export const canVisit = (path, role) => {
  const rule = PROTECTED_ROUTES.find((route) => path.startsWith(route.prefix));
  return !rule || rule.roles.includes(role);
};

// Go back to where the user wanted to go, but only if their role allows it
export const getRedirectPath = (from, role) =>
  from && from !== "/login" && canVisit(from, role)
    ? from
    : ROLE_HOME[role] || "/";
