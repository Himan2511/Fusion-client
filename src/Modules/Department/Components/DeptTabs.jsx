import React, { useState, Suspense, lazy } from "react";
import { Button, Flex, Tabs, Text, Title, Box, Paper } from "@mantine/core";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import PropTypes from "prop-types";

// Lazy load all sub-components
const AboutUs = lazy(() => import("./AboutUs"));
const Facilities = lazy(() => import("./Facilities"));
const Faculty = lazy(() => import("./Faculty"));
const Studentcat = lazy(() => import("./Studentcat"));
const Announcements = lazy(() => import("./Announcements"));
const Alumnicat = lazy(() => import("./Alumnicat"));
const ViewFeedback = lazy(() => import("./ViewFeedback"));
const StockInventory = lazy(() => import("./StockInventory"));
const TimetableView = lazy(() => import("./TimetableView"));
const AnnouncementManage = lazy(() => import("./AnnouncementManage"));
const ChangeRequestManage = lazy(() => import("./ChangeRequestManage"));

/**
 * DeptTabs — shows tabs for a specific department branch.
 *
 * Props:
 *   branch     — department code e.g. "CSE"
 *   isHOD      — current user is HOD
 *   isDeptAdmin — current user is DeptAdmin
 *   isFaculty  — current user is Faculty
 *   isStudent  — current user is Student
 */
function DeptTabs({
  branch,
  isHOD,
  isDeptAdmin,
  isFaculty,
  isStudent,
  selectedRole,
}) {
  const [activeTab, setActiveTab] = useState("0");

  // Build tab list dynamically based on role
  const tabItems = [
    { title: "About Us", key: "about" },
    { title: "Faculties", key: "faculties" },
    { title: "Students", key: "students" },
    { title: "Announcements", key: "announcements" },
    { title: "Alumni", key: "alumni" },
    { title: "Facilities & Labs", key: "facilities" },
    { title: "Timetables", key: "timetables" },
  ];

  // Stock — visible to Faculty, DeptAdmin, HOD (not Students)
  if (!isStudent) {
    tabItems.push({ title: "Stock Inventory", key: "stock" });
  }

  // Feedback tab - visible to everyone in the department
  tabItems.push({ title: "Feedback", key: "feedback" });

  // Announcement management — HOD only (separate from browse)
  if (isHOD) {
    tabItems.push({ title: "Manage Announcements", key: "manage_ann" });
  }

  // Change Requests — HOD and DeptAdmin
  if (isHOD || isDeptAdmin) {
    tabItems.push({ title: "Change Requests", key: "change_requests" });
  }

  const handleTabChange = (direction) => {
    const newIndex =
      direction === "next"
        ? Math.min(+activeTab + 1, tabItems.length - 1)
        : Math.max(+activeTab - 1, 0);
    setActiveTab(String(newIndex));
  };

  const renderTabContent = () => {
    const key = tabItems[+activeTab]?.key;
    const map = {
      about: <AboutUs branch={branch} />,
      faculties: <Faculty branch={branch} />,
      students: <Studentcat branch={branch} />,
      announcements: <Announcements branch={branch} />,
      alumni: <Alumnicat />,
      facilities: (
        <Facilities branch={branch} isDeptAdmin={isDeptAdmin} isHOD={isHOD} />
      ),
      timetables: (
        <TimetableView
          branch={branch}
          isHOD={isHOD}
          isDeptAdmin={isDeptAdmin}
        />
      ),
      stock: (
        <StockInventory
          branch={branch}
          isHOD={isHOD}
          isDeptAdmin={isDeptAdmin}
          isFaculty={isFaculty}
        />
      ),
      feedback: (
        <ViewFeedback
          branch={branch}
          isHOD={isHOD}
          isDeptAdmin={isDeptAdmin}
          isFaculty={isFaculty}
          isStudent={isStudent}
          selectedRole={selectedRole}
        />
      ),
      manage_ann: (
        <AnnouncementManage
          isHOD={isHOD}
          isFaculty={isFaculty}
          isDeptAdmin={isDeptAdmin}
        />
      ),
      change_requests: (
        <ChangeRequestManage
          branch={branch}
          isHOD={isHOD}
          isDeptAdmin={isDeptAdmin}
        />
      ),
    };
    return map[key] || null;
  };

  return (
    <Box px="md" py="xl">
      <Title order={2} mb="lg" fw={600} c="blue.7">
        Welcome to {branch} Department
      </Title>

      <Flex align="center" gap="xs" mb="md">
        <Button
          onClick={() => handleTabChange("prev")}
          variant="light"
          size="sm"
          color="blue"
        >
          <CaretLeft size={20} />
        </Button>

        <Box
          style={{
            display: "flex",
            flexWrap: "nowrap",
            overflow: "hidden",
          }}
        >
          <Tabs
            value={activeTab}
            onChange={setActiveTab}
            color="blue"
            variant="pills"
            radius="lg"
            keepMounted={false}
            style={{ whiteSpace: "nowrap" }}
          >
            <Tabs.List style={{ flexWrap: "nowrap" }}>
              {tabItems.map((item, index) => (
                <Tabs.Tab
                  value={String(index)}
                  key={item.key}
                  style={{ marginRight: 12, fontWeight: 600 }}
                >
                  {item.title}
                </Tabs.Tab>
              ))}
            </Tabs.List>
          </Tabs>
        </Box>

        <Button
          onClick={() => handleTabChange("next")}
          variant="light"
          size="sm"
          color="blue"
        >
          <CaretRight size={20} />
        </Button>
      </Flex>

      <Paper withBorder shadow="sm" radius="md" p="md" w="100%">
        <Suspense fallback={<Text c="dimmed">Loading content...</Text>}>
          {renderTabContent()}
        </Suspense>
      </Paper>
    </Box>
  );
}

DeptTabs.propTypes = {
  branch: PropTypes.string.isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
  isFaculty: PropTypes.bool,
  isStudent: PropTypes.bool,
  selectedRole: PropTypes.string,
};

DeptTabs.defaultProps = {
  isHOD: false,
  isDeptAdmin: false,
  isFaculty: false,
  isStudent: false,
};

export default DeptTabs;
