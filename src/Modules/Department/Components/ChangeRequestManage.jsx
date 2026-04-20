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
  TextInput,
  Select,
} from "@mantine/core";
import {
  IconFileDescription,
  IconPlus,
  IconCheck,
  IconX,
  IconAlertCircle,
} from "@tabler/icons-react";
import { host } from "../../../routes/globalRoutes";

const STATUS_COLOR = { Pending: "blue", Approved: "green", Rejected: "red" };
const CHANGE_TYPES = [
  "general",
  "info_update",
  "policy",
  "curriculum",
  "staffing",
];

// ─── Create Change Request Modal ──────────────────────────────────────────────
function CreateChangeRequestModal({ opened, onClose, branch, onSuccess }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [changeType, setChangeType] = useState("general");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!description.trim()) {
      setError("Description is required.");
      return;
    }
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    try {
      await axios.post(
        `${host}/dep/api/change-requests/`,
        {
          title,
          description,
          department: branch,
          change_type: changeType,
        },
        { headers: { Authorization: `Token ${token}` } },
      );
      onSuccess();
      onClose();
      setTitle("");
      setDescription("");
      setChangeType("general");
    } catch (err) {
      setError(
        err?.response?.data?.error || "Failed to submit change request.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Submit Change Request"
      centered
      size="lg"
    >
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <TextInput
          label="Title"
          placeholder="Brief title for the change..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <Select
          label="Change Type"
          data={CHANGE_TYPES.map((t) => ({
            value: t,
            label: t.replace("_", " ").replace(/\b\w/g, (c) => c.toUpperCase()),
          }))}
          value={changeType}
          onChange={setChangeType}
        />
        <Textarea
          label="Description"
          placeholder="Describe the proposed change in detail..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          minRows={4}
          required
        />
        <Button
          onClick={handleSubmit}
          loading={loading}
          leftIcon={<IconPlus size={16} />}
        >
          Submit Request
        </Button>
      </Stack>
    </Modal>
  );
}

CreateChangeRequestModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  branch: PropTypes.string.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ChangeRequestManage({ branch, isHOD, isDeptAdmin }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedCR, setSelectedCR] = useState(null);
  const [remarks, setRemarks] = useState("");

  const token = localStorage.getItem("authToken");
  const headers = { Authorization: `Token ${token}` };

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${host}/dep/api/change-requests/`, {
        headers,
      });
      setRequests(res.data);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, action) => {
    setActionLoading(`${action}-${id}`);
    try {
      await axios.patch(
        `${host}/dep/api/change-requests/${id}/action/`,
        { action, remarks },
        { headers },
      );
      setRemarks("");
      setSelectedCR(null);
      fetchRequests();
    } catch (err) {
      alert(err?.response?.data?.error || "Action failed.");
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [branch]);

  return (
    <Stack spacing="xl">
      <Paper withBorder shadow="sm" p="lg" radius="md">
        <Group position="apart" mb="md">
          <Group spacing="xs">
            <IconFileDescription size={22} color="#4c6ef5" />
            <Title order={4} c="blue.7">
              Change Requests — {branch}
            </Title>
          </Group>
          {(isHOD || isDeptAdmin) && (
            <Button
              size="sm"
              leftIcon={<IconPlus size={16} />}
              onClick={() => setCreateModal(true)}
            >
              New Change Request
            </Button>
          )}
        </Group>

        {loading ? (
          <Center>
            <Loader />
          </Center>
        ) : requests.length === 0 ? (
          <Text c="dimmed" ta="center">
            No change requests found.
          </Text>
        ) : (
          <Table striped withBorder withColumnBorders>
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Submitted By</th>
                <th>Status</th>
                <th>Date</th>
                {isHOD && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {requests.map((cr) => (
                <tr
                  key={cr.id}
                  onClick={() => setSelectedCR(cr)}
                  style={{ cursor: "pointer" }}
                >
                  <td style={{ maxWidth: 200 }}>
                    <Text size="sm">{cr.title}</Text>
                  </td>
                  <td>
                    <Badge color="violet" variant="light">
                      {cr.change_type?.replace("_", " ") || "general"}
                    </Badge>
                  </td>
                  <td>{cr.submitted_by_name || "—"}</td>
                  <td>
                    <Badge
                      color={STATUS_COLOR[cr.status] || "gray"}
                      variant="filled"
                    >
                      {cr.status}
                    </Badge>
                  </td>
                  <td>
                    <Text size="xs" c="dimmed">
                      {new Date(cr.created_at).toLocaleDateString()}
                    </Text>
                  </td>
                  {isHOD && (
                    <td>
                      {cr.status === "Pending" && (
                        <Group spacing={6}>
                          <Tooltip label="Approve">
                            <ActionIcon
                              color="green"
                              variant="filled"
                              loading={actionLoading === `approve-${cr.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAction(cr.id, "approve");
                              }}
                            >
                              <IconCheck size={14} />
                            </ActionIcon>
                          </Tooltip>
                          <Tooltip label="Reject">
                            <ActionIcon
                              color="red"
                              variant="filled"
                              loading={actionLoading === `reject-${cr.id}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAction(cr.id, "reject");
                              }}
                            >
                              <IconX size={14} />
                            </ActionIcon>
                          </Tooltip>
                        </Group>
                      )}
                      {cr.status !== "Pending" && (
                        <Text size="xs" c="dimmed">
                          {cr.reviewed_by_name || "—"}
                        </Text>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Paper>

      {/* Detail Modal */}
      <Modal
        opened={!!selectedCR}
        onClose={() => setSelectedCR(null)}
        title="Change Request Details"
        centered
        size="lg"
      >
        {selectedCR && (
          <Stack spacing="sm">
            <Group position="apart">
              <Badge
                color={STATUS_COLOR[selectedCR.status] || "gray"}
                size="lg"
              >
                {selectedCR.status}
              </Badge>
              <Text size="sm" c="dimmed">
                Submitted: {new Date(selectedCR.created_at).toLocaleString()}
              </Text>
            </Group>
            <Title order={5}>{selectedCR.title}</Title>
            <Badge color="violet" variant="light">
              {selectedCR.change_type?.replace("_", " ") || "general"}
            </Badge>
            <Paper withBorder p="md" bg="gray.0">
              <Text style={{ whiteSpace: "pre-wrap" }}>
                {selectedCR.description}
              </Text>
            </Paper>
            <Group>
              <Text fw={500}>Submitted By:</Text>
              <Text>{selectedCR.submitted_by_name || "—"}</Text>
            </Group>
            {selectedCR.reviewed_by_name && (
              <Group>
                <Text fw={500}>Reviewed By:</Text>
                <Text>{selectedCR.reviewed_by_name}</Text>
              </Group>
            )}
            {selectedCR.hod_remarks && (
              <Group>
                <Text fw={500}>HOD Remarks:</Text>
                <Text>{selectedCR.hod_remarks}</Text>
              </Group>
            )}

            {isHOD && selectedCR.status === "Pending" && (
              <Stack spacing="xs" mt="md">
                <Textarea
                  label="Remarks (optional)"
                  placeholder="Add your remarks..."
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  minRows={2}
                />
                <Group position="right">
                  <Button
                    color="green"
                    loading={actionLoading === `approve-${selectedCR.id}`}
                    onClick={() => handleAction(selectedCR.id, "approve")}
                  >
                    Approve
                  </Button>
                  <Button
                    color="red"
                    loading={actionLoading === `reject-${selectedCR.id}`}
                    onClick={() => handleAction(selectedCR.id, "reject")}
                  >
                    Reject
                  </Button>
                </Group>
              </Stack>
            )}
          </Stack>
        )}
      </Modal>

      <CreateChangeRequestModal
        opened={createModal}
        onClose={() => setCreateModal(false)}
        branch={branch}
        onSuccess={fetchRequests}
      />
    </Stack>
  );
}

ChangeRequestManage.propTypes = {
  branch: PropTypes.string.isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
};
