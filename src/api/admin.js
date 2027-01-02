import client from "./client";

export const getAdminAuctions = (params) =>
  client.get("/admin/auctions", { params }).then((res) => res.data);

export const approveAuction = (id) =>
  client.patch(`/admin/auctions/${id}/approve`).then((res) => res.data);

export const rejectAuction = (id, reason) =>
  client
    .patch(`/admin/auctions/${id}/reject`, { reason })
    .then((res) => res.data);

export const getUsers = (params) =>
  client.get("/admin/users", { params }).then((res) => res.data);

export const toggleBlockUser = (id) =>
  client.patch(`/admin/users/${id}/block`).then((res) => res.data);

export const getStats = () =>
  client.get("/admin/stats").then((res) => res.data);
