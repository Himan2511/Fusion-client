import { host } from "../globalRoutes";

// Existing routes
export const getAnnouncements = `${host}/dep/api/dep-main/`;
export const makeAnnouncements = `${host}/dep/api/announcements/`;
export const getLabs = `${host}/dep/api/labs/`;
export const editLabs = `${host}/dep/api/labsadd/`;
export const getInformation = `${host}/dep/api/information/`;
export const editInformation = `${host}/dep/api/information/update-create/`;

// New routes
export const depMainRoute = `${host}/dep/api/dep-main/`;
export const announcementsRoute = `${host}/dep/api/announcements/`;
export const announcementDetailRoute = (id) =>
  `${host}/dep/api/announcements/${id}/`;

export const feedbackCreateRoute = `${host}/dep/api/feedback/create/`;
export const feedbackListRoute = `${host}/dep/api/feedback/`;
export const feedbackUpdateRoute = (id) =>
  `${host}/dep/api/feedback/${id}/update/`;

export const stockListRoute = `${host}/dep/api/stock/`;
export const stockDetailRoute = (id) => `${host}/dep/api/stock/${id}/`;
export const stockRequestsRoute = `${host}/dep/api/stock-requests/`;
export const stockRequestActionRoute = (id) =>
  `${host}/dep/api/stock-requests/${id}/action/`;

export const timetablesRoute = `${host}/dep/api/timetables/`;
export const timetableApproveRoute = (id) =>
  `${host}/dep/api/timetables/${id}/approve/`;
export const timetableDeleteRoute = (id) =>
  `${host}/dep/api/timetables/${id}/delete/`;
