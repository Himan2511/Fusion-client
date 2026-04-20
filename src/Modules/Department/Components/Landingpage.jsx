/* eslint-disable no-return-assign */
import React, { lazy, Suspense, useRef, useState } from "react";
import {
  Container,
  Grid,
  Menu,
  Button,
  Group,
  Title,
  Box,
  Tabs,
  Loader,
  Text,
} from "@mantine/core";
import {
  CaretDown,
  CaretUp,
  CaretLeft,
  CaretRight,
} from "@phosphor-icons/react";
import { useDepRole } from "./useDepRole";

// Lazy load components
const ViewFeedback = lazy(() => import("./ViewFeedback"));
const DeptTabs = lazy(() => import("./DeptTabs"));
const AnnouncementManage = lazy(() => import("./AnnouncementManage"));

const departments = [
  { title: "CSE Department", id: "3", code: "CSE" },
  { title: "ECE Department", id: "4", code: "ECE" },
  { title: "ME Department", id: "5", code: "ME" },
  { title: "SM Department", id: "6", code: "SM" },
  { title: "Design Department", id: "7", code: "DS" },
  { title: "Liberal Arts Department", id: "8", code: "LA" },
  { title: "Natural Science", id: "9", code: "NS" },
];

export default function LandingPage() {
  const {
    isHOD,
    isDeptAdmin,
    isFaculty,
    isStudent,
    userDept,
    role: selectedRole,
    loading,
    error,
  } = useDepRole();

  const [activeTab, setActiveTab] = useState(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const tabsListRef = useRef(null);

  // Auto-select user's own department tab once loaded
  React.useEffect(() => {
    if (!loading && userDept) {
      const deptObj = departments.find((d) => d.code === userDept);
      setActiveTab(deptObj?.id || departments[0].id);
    }
  }, [loading, userDept]);

  const handleTabChange = (direction) => {
    const validTabs = ["feedback", "announcements"];
    const nextTabIndex =
      validTabs.indexOf(activeTab) + (direction === "next" ? 1 : -1);
    if (nextTabIndex >= 0 && nextTabIndex < validTabs.length) {
      setActiveTab(validTabs[nextTabIndex]);
    }
  };

  const renderTabContent = () => (
    <Suspense fallback={<Loader />}>
      {activeTab === "feedback" && (
        <ViewFeedback
          branch={userDept}
          isHOD={isHOD}
          isDeptAdmin={isDeptAdmin}
          isFaculty={isFaculty}
          isStudent={isStudent}
          selectedRole={selectedRole}
        />
      )}
      {activeTab === "announcements" && (
        <AnnouncementManage
          isHOD={isHOD}
          isFaculty={isFaculty}
          isDeptAdmin={isDeptAdmin}
        />
      )}
      {departments.map((dept) =>
        activeTab === dept.id ? (
          <DeptTabs
            key={dept.id}
            branch={dept.code}
            isHOD={isHOD}
            isDeptAdmin={isDeptAdmin}
            isFaculty={isFaculty}
            isStudent={isStudent}
            selectedRole={selectedRole}
          />
        ) : null,
      )}
    </Suspense>
  );

  if (loading) return <Loader />;
  if (error) return <Text color="red">{error}</Text>;

  const currentDept = departments.find((d) => d.code === userDept);

  // Build visible action buttons
  const showFeedback = isStudent || isFaculty;
  const showManageAnn = isHOD || isDeptAdmin || isFaculty;

  return (
    <Container fluid>
      <Grid>
        <Grid.Col span={12}>
          <Group
            position="apart"
            align="center"
            mb="lg"
            style={{ flexWrap: "nowrap" }}
          >
            {/* Portal title — click to return to user's department */}
            <Title
              order={2}
              style={{
                cursor: "pointer",
                color: "#1C6FB1",
                transition: "color 0.3s ease",
              }}
              onClick={() => {
                const deptObj = departments.find((d) => d.code === userDept);
                setActiveTab(deptObj?.id || departments[0].id);
              }}
              onMouseEnter={(e) => (e.target.style.color = "#1C6FB1")}
              onMouseLeave={(e) => (e.target.style.color = "black")}
            >
              Department Portal
            </Title>

            <Group spacing="sm" style={{ marginLeft: "auto" }}>
              <Button
                onClick={() => handleTabChange("prev")}
                variant="subtle"
                p={0}
                mr="xs"
              >
                <CaretLeft size={24} />
              </Button>

              <Box
                style={{ maxWidth: "80%", overflowX: "auto" }}
                ref={tabsListRef}
              >
                <Tabs value={activeTab} onChange={setActiveTab}>
                  <Tabs.List>
                    {showManageAnn && (
                      <Button
                        variant={
                          activeTab === "announcements" ? "filled" : "light"
                        }
                        onClick={() => setActiveTab("announcements")}
                        size="sm"
                      >
                        {isHOD ? "Manage Announcements" : "Make Announcement"}
                      </Button>
                    )}
                    {showFeedback && (
                      <Button
                        variant={activeTab === "feedback" ? "filled" : "light"}
                        onClick={() => setActiveTab("feedback")}
                        size="sm"
                      >
                        Provide Feedback
                      </Button>
                    )}
                  </Tabs.List>
                </Tabs>
              </Box>

              <Button
                onClick={() => handleTabChange("next")}
                variant="subtle"
                p={0}
                ml="xs"
              >
                <CaretRight size={24} />
              </Button>

              {/* Department dropdown */}
              <Menu position="bottom-end" withinPortal>
                <Menu.Target>
                  <Button
                    variant="subtle"
                    style={{ marginRight: "50px", fontSize: "16px" }}
                    onClick={() => setIsDropdownOpen((prev) => !prev)}
                  >
                    {currentDept?.title || "Select Department"}
                    {isDropdownOpen ? (
                      <CaretUp size={20} style={{ marginLeft: "10px" }} />
                    ) : (
                      <CaretDown size={20} style={{ marginLeft: "10px" }} />
                    )}
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  {departments.map((dept) => (
                    <Menu.Item
                      key={dept.id}
                      onClick={() => {
                        setActiveTab(dept.id);
                        setIsDropdownOpen(false);
                      }}
                      fw={activeTab === dept.id ? 700 : 400}
                    >
                      {dept.title}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            </Group>
          </Group>
        </Grid.Col>
        <Grid.Col span={12}>
          {activeTab !== null ? (
            renderTabContent()
          ) : (
            <Text>Select a department or action to view content</Text>
          )}
        </Grid.Col>
      </Grid>
    </Container>
  );
}
