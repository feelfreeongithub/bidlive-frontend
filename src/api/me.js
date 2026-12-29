import client from "./client";

export const getMyBids = (params) =>
  client.get("/me/bids", { params }).then((res) => res.data);
export const getMyWins = (params) =>
  client.get("/me/won", { params }).then((res) => res.data);
export const getMyAuctions = (params) =>
  client.get("/me/auctions", { params }).then((res) => res.data);
