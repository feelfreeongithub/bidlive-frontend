import client from "./client";

export const getAuctions = (params) =>
  client.get("/auctions", { params }).then((res) => res.data);
export const getAuction = (id) =>
  client.get(`/auctions/${id}`).then((res) => res.data);
export const createAuction = (formData) =>
  client.post("/auctions", formData).then((res) => res.data);
export const updateAuction = (id, data) =>
  client.patch(`/auctions/${id}`, data).then((res) => res.data);
export const deleteAuction = (id) =>
  client.delete(`/auctions/${id}`).then((res) => res.data);

export const getBids = (id, params) =>
  client.get(`/auctions/${id}/bids`, { params }).then((res) => res.data);
export const placeBid = (id, amount) =>
  client.post(`/auctions/${id}/bids`, { amount }).then((res) => res.data);
