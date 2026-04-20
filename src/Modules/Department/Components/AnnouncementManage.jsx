import React, { useState, useEffect } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import {
  Title,
  Paper,
  Table,
  Badge,
  Button,
  Group,
  Text,
  Loader,
  Center,
  Stack,
  ActionIcon,
  Tooltip,
  Alert,
  Modal,
  Textarea,
  Select,
} from "@mantine/core";
import {
  IconBell,
  IconTrash,
  IconEyeOff,
  IconEye,
  IconAlertCircle,
  IconPlus,
} from "@tabler/icons-react";
import { host } from "../../../routes/globalRoutes";

const DEPTS = ["ALL", "CSE", "ECE", "ME", "SM", "Design", "Natural Science"];

// ─── Create Announcement Modal ────────────────────────────────────────────────
function CreateAnnouncementModal({ opened, onClose, onSuccess }) {
  const [message, setMessage] = useState("");
  const [department, setDepartment] = useState("ALL");
  const [programme, setProgramme] = useState("ALL");
  const [batch, setBatch] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!message.trim()) {
      setError("Message is required.");
      return;
    }
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    try {
      await axios.post(
        `${host}/dep/api/announcements/`,
        {
          message,
          department,
          programme,
          batch,
        },
        { headers: { Authorization: `Token ${token}` } },
      );
      onSuccess();
      onClose();
      setMessage("");
      setDepartment("ALL");
      setProgramme("ALL");
      setBatch("All");
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to create announcement.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Create Announcement"
      centered
      size="lg"
    >
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <Textarea
          label="Announcement Message"
          placeholder="Enter announcement text..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          minRows={3}
          required
        />
        <Select
          label="Department"
          data={DEPTS}
          value={department}
          onChange={setDepartment}
        />
        <Select
          label="Programme"
          data={["ALL", "B.Tech", "M.Tech", "PhD", "B.Des"]}
          value={programme}
          onChange={setProgramme}
        />
        <Select
          label="Batch"
          data={["All", "Year-1", "Year-2", "Year-3", "Year-4"]}
          value={batch}
          onChange={setBatch}
        />
        <Button
          onClick={handleSubmit}
          loading={loading}
          leftIcon={<IconPlus size={16} />}
        >
          Create Announcement
        </Button>
      </Stack>
    </Modal>
  );
}

CreateAnnouncementModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

// ─── Main HOD Announcement Management ────────────────────────────────────────
export default function AnnouncementManage({ isHOD, isFaculty, isDeptAdmin }) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);

  const canCreate = isHOD || isFaculty || isDeptAdmin;
  const canManage = isHOD; // Only HOD can delete/hide

  const token = localStorage.getItem("authToken");
  const headers = { Authorization: `Token ${token}` };

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${host}/dep/api/announcements/`, {
        headers,
      });
      setAnnouncements(res.data);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Permanently delete this announcement?")) return;
    setActionLoading(`delete-${id}`);
    try {
      await axios.delete(`${host}/dep/api/announcements/${id}/`, { headers });
      fetchAnnouncements();
    } catch (err) {
      alert(err?.response?.data?.detail || "Delete failed.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleToggleHide = async (id) => {
    setActionLoading(`hide-${id}`);
    try {
      await axios.patch(
        `${host}/dep/api/announcements/${id}/`,
        {},
        { headers },
      );
      fetchAnnouncements();
    } catch (err) {
      alert(err?.response?.data?.detail || "Action failed.");
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  return (
    <Stack spacing="xl">
      <Paper withBorder shadow="sm" p="lg" radius="md">
        <Group position="apart" mb="md">
          <Group spacing="xs">
            <IconBell size={22} color="#4c6ef5" />
            <Title order={4} c="blue.7">
              {canManage ? "Manage Announcements" : "My Announcements"}
            </Title>
          </Group>
          {canCreate && (
            <Button
              size="sm"
              leftIcon={<IconPlus size={16} />}
              onClick={() => setCreateModal(true)}
            >
              New Announcement
            </Button>
          )}
        </Group>

        {loading ? (
          <Center>
            <Loader />
          </Center>
        ) : announcements.length === 0 ? (
          <Text c="dimmed" ta="center">
            No announcements found.
          </Text>
        ) : (
          <Table striped withBorder withColumnBorders>
            <thead>
              <tr>
                <th>Message</th>
                <th>Department</th>
                <th>Programme</th>
                <th>Batch</th>
                <th>Posted By</th>
                <th>Date</th>
                <th>Status</th>
                {canManage && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {announcements.map((ann) => (
                <tr key={ann.id} style={{ opacity: ann.is_hidden ? 0.5 : 1 }}>
                  <td style={{ maxWidth: 250 }}>
                    <Text size="sm">{ann.message}</Text>
                  </td>
                  <td>
                    <Badge color="blue" variant="light">
                      {ann.department}
                    </Badge>
                  </td>
                  <td>{ann.programme || "—"}</td>
                  <td>{ann.batch || "—"}</td>
                  <td>{ann.maker_name || ann.maker_id}</td>
                  <td>
                    <Text size="xs" c="dimmed">
                      {new Date(ann.ann_date).toLocaleDateString()}
                    </Text>
                  </td>
                  <td>
                    <Badge
                      color={ann.is_hidden ? "gray" : "green"}
                      variant="filled"
                    >
                      {ann.is_hidden ? "Hidden" : "Active"}
                    </Badge>
                  </td>
                  {canManage && (
                    <td>
                      <Group spacing={6}>
                        <Tooltip label={ann.is_hidden ? "Show" : "Hide"}>
                          <ActionIcon
                            color={ann.is_hidden ? "teal" : "gray"}
                            variant="light"
                            loading={actionLoading === `hide-${ann.id}`}
                            onClick={() => handleToggleHide(ann.id)}
                          >
                            {ann.is_hidden ? (
                              <IconEye size={14} />
                            ) : (
                              <IconEyeOff size={14} />
                            )}
                          </ActionIcon>
                        </Tooltip>
                        <Tooltip label="Delete permanently">
                          <ActionIcon
                            color="red"
                            variant="light"
                            loading={actionLoading === `delete-${ann.id}`}
                            onClick={() => handleDelete(ann.id)}
                          >
                            <IconTrash size={14} />
                          </ActionIcon>
                        </Tooltip>
                      </Group>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Paper>

      <CreateAnnouncementModal
        opened={createModal}
        onClose={() => setCreateModal(false)}
        onSuccess={fetchAnnouncements}
      />
    </Stack>
  );
}

AnnouncementManage.propTypes = {
  isHOD: PropTypes.bool,
  isFaculty: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
};
