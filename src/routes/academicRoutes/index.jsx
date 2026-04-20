import { host } from "../globalRoutes";

// --- ORIGINAL ROUTES ---
export const calendarRoute = `${host}/aims/api/calendar/`;
export const editCalendarRoute = `${host}/aims/api/update-calendar/`;
export const addCalendarRoute = `${host}/aims/api/add-calendar/`;
export const deleteCalendarRoute = `${host}/aims/api/delete-calendar/`;
export const nextSemCoursesRoute = `${host}/academic-procedures/api/stu/next_sem_courses/`;
export const currentCourseRegistrationRoute = `${host}/academic-procedures/api/stu/current_courseregistration/`;
export const preCourseRegistrationRoute = `${host}/academic-procedures/api/stu/preregistration/`;
export const preCourseRegistrationSubmitRoute = `${host}/academic-procedures/api/stu/preregistration/submit/`;
export const swayamRegistrationRoute = `${host}/academic-procedures/api/stu/swayam_courses/`;
export const swayamRegistrationSubmitRoute = `${host}/academic-procedures/api/stu/swayam/submit/`;
export const finalRegistrationPageRoute = `${host}/academic-procedures/api/stu/finalregistrationpage/`;
export const finalRegistrationRoute = `${host}/academic-procedures/api/stu/final_registration/`;
export const studentListRoute = `${host}/academic-procedures/api/acad/student_list/`;
export const courseListRoute = `${host}/academic-procedures/api/acad/course_list/`;
export const verifyRegistrationRoute = `${host}/academic-procedures/api/acad/verify_registration/`;
export const batchesRoute = `${host}/programme_curriculum/api/admin_batches/`;
export const checkAllocationRoute = `${host}/aims/api/check-allocation`;
export const startAllocationRoute = `${host}/aims/api/start-allocation`;
export const getStudentCourseRoute = `${host}/academic-procedures/api/acad/verify_course/`;
export const dropStudentCourseRoute = `${host}/academic-procedures/api/acad/verify_course/drop/`;
export const addStudentCourseRoute = `${host}/academic-procedures/api/acad/addCourse/`;
export const generatexlsheet = `${host}/aims/api/generatexlsheet`;
export const academicProceduresFaculty = `${host}/academic-procedures/api/fac/academic_procedures_faculty`;
export const getAllCourses = `${host}/academic-procedures/api/acad/get_all_courses`;
export const generateprereport = `${host}/aims/api/generate_preregistration_report/`;
export const searchPreRegistrationRoute = `${host}/academic-procedures/api/acad/search_preregistration/`;
export const deletePreRegistrationRoute = `${host}/academic-procedures/api/acad/delete_preregistration/`;
export const allotCoursesRoute = `${host}/academic-procedures/api/acad/allot_courses/`;

// --- NEW EXPORTS TO FIX VITE BUILD ERRORS ---

// Calendar Routes
export const clearCalendarRoute = `${host}/aims/api/clear-calendar/`;
export const exportCalendarRoute = `${host}/aims/api/export-calendar/`;
export const importCalendarRoute = `${host}/aims/api/import-calendar/`;

// Admin Dashboard & Requests Routes
export const adminListAddRequestsRoute = `${host}/academic-procedures/api/acad/add_requests/`;
export const approveAddRequestsRoute = `${host}/academic-procedures/api/acad/approve_add/`;
export const deleteAddRequestsRoute = `${host}/academic-procedures/api/acad/delete_add/`;

export const adminListDropRequestsRoute = `${host}/academic-procedures/api/acad/drop_requests/`;
export const approveDropRequestsRoute = `${host}/academic-procedures/api/acad/approve_drop/`;
export const deleteDropRequestsRoute = `${host}/academic-procedures/api/acad/delete_drop/`;

export const adminListRequestsRoute = `${host}/academic-procedures/api/acad/replacement_requests/`;
export const allotReplacementCoursesRoute = `${host}/academic-procedures/api/acad/allot_replacement/`;
export const revertReplacementRequestsRoute = `${host}/academic-procedures/api/acad/revert_replacement/`;
export const deleteReplacementRequestsRoute = `${host}/academic-procedures/api/acad/delete_replacement/`;

// Batches & Promotions
export const listBatchesRoute = `${host}/academic-procedures/api/acad/list_batches/`;
export const listStudentsRoute = `${host}/academic-procedures/api/acad/list_students/`;
export const applyBatchRoute = `${host}/academic-procedures/api/acad/apply_batch/`;
export const listStudentsPromoteRoute = `${host}/academic-procedures/api/acad/list_students_promote/`;
export const applyPromoteRoute = `${host}/academic-procedures/api/acad/apply_promote/`;

// Students & Courses Generic
export const StudentSearchRoute = `${host}/academic-procedures/api/acad/student_search/`;
export const availableCoursesRoute = `${host}/aims/api/available-courses/`;
export const semesterOptionsRoute = `${host}/academic-procedures/api/acad/semester_options/`;
export const courseRegistrationReceiptRoute = `${host}/academic-procedures/api/stu/registration_receipt/`;
export const getCourseSlotsRoute = `${host}/academic-procedures/api/stu/course_slots/`;
export const getCoursesRoute = `${host}/academic-procedures/api/stu/courses/`;

// Feedback Routes
export const adminCoursesRoute = `${host}/academic-procedures/api/acad/feedback_courses/`;
export const adminAllStatsRoute = `${host}/academic-procedures/api/acad/feedback_stats/`;
export const instCoursesRoute = `${host}/academic-procedures/api/fac/feedback_courses/`;
export const instAllStatsRoute = `${host}/academic-procedures/api/fac/feedback_stats/`;
export const studentQuestionsRoute = `${host}/academic-procedures/api/stu/feedback_questions/`;
export const studentSubmitRoute = `${host}/academic-procedures/api/stu/feedback_submit/`;

// Student Specific Action Routes
export const studentListRequestsRoute = `${host}/academic-procedures/api/stu/list_requests/`;
export const studentDropRequestsRoute = `${host}/academic-procedures/api/stu/drop_requests/`;
export const studentAddRequestsRoute = `${host}/academic-procedures/api/stu/add_requests/`;
export const studentAvailableAddCourseSlotsRoute = `${host}/academic-procedures/api/stu/available_add_slots/`;
export const studentAvailableAddCoursesRoute = `${host}/academic-procedures/api/stu/available_add_courses/`;
export const studentAddCourseRoute = `${host}/academic-procedures/api/stu/add_course/`;
export const studentCalenderRoute = `${host}/aims/api/student_calendar/`;
export const studentRegisteredSlotsRoute = `${host}/academic-procedures/api/stu/registered_slots/`;
export const studentBatchCreateRoute = `${host}/academic-procedures/api/stu/batch_create/`;
export const studentDropRegistrationsRoute = `${host}/academic-procedures/api/stu/drop_registrations/`;
export const studentDropCourseRoute = `${host}/academic-procedures/api/stu/drop_course/`;
