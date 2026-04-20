import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { host } from "../../../routes/globalRoutes";

/**
 * useDepRole — determines department role from the user's CURRENTLY SELECTED
 * role (from the header role-switcher stored in Redux), NOT from all
 * designations.  This ensures that when a user with multiple designations
 * selects "academic_user" they see the student/submitter view, and when
 * they switch to "HOD (CSE)" they see the admin view.
 *
 * Returns:
 *   isHOD        — user is currently acting as HOD
 *   isDeptAdmin  — user is currently acting as DeptAdmin
 *   isFaculty    — user is currently acting as Faculty / Professor
 *   isStudent    — user is currently acting as Student or academic_user
 *   userDept     — department name string (e.g. "CSE")
 *   role         — raw selected role string
 *   loading      — whether the fetch is in progress
 *   error        — error message if fetch failed
 */
export function useDepRole() {
  // The currently selected role from the header role-switcher
  const selectedRole = useSelector((s) => s.user.role) || "";

  const [state, setState] = useState({
    isHOD: false,
    isDeptAdmin: false,
    isFaculty: false,
    isStudent: false,
    userDept: null,
    role: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    axios
      .get(`${host}/dep/api/dep-main/`, {
        headers: { Authorization: `Token ${token}` },
      })
      .then((res) => {
        const { department } = res.data;

        // Derive booleans from the SELECTED role, not from all designations
        const r = selectedRole.toLowerCase();

        const isHOD = r.includes("hod");
        const isDeptAdmin = r.includes("deptadmin") || r.includes("dept_admin");
        const isFaculty =
          r.includes("professor") ||
          r.includes("faculty") ||
          r === "associate professor" ||
          r === "assistant professor";
        const isStudent = r === "student" || r === "academic_user";

        setState({
          isHOD,
          isDeptAdmin,
          isFaculty,
          isStudent,
          userDept: department,
          role: selectedRole,
          loading: false,
          error: null,
        });
      })
      .catch((err) => {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: err?.response?.data?.detail || "Failed to fetch role",
        }));
      });
  }, [selectedRole]);

  return state;
}
