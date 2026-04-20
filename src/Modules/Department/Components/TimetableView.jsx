import React, { useState, useEffect } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import {
  Title,
  Paper,
  Stack,
  Group,
  Button,
  Text,
  Loader,
  Center,
  FileInput,
  Select,
  Modal,
  Alert,
  Table,
  ActionIcon,
  Tooltip,
  Divider,
} from "@mantine/core";
import {
  IconCalendar,
  IconUpload,
  IconCheck,
  IconX,
  IconDownload,
  IconAlertCircle,
  IconClock,
} from "@tabler/icons-react";
import { host } from "../../../routes/globalRoutes";

const PROGRAMMES = ["ALL", "B.Tech", "M.Tech", "PhD", "B.Des"];
const YEARS = ["ALL", "Year-1", "Year-2", "Year-3", "Year-4"];

// ─── Upload Modal (DeptAdmin only) ───────────────────────────────────────────
function UploadTimetableModal({ opened, onClose, branch, onSuccess }) {
  const [file, setFile] = useState(null);
  const [programme, setProgramme] = useState("ALL");
  const [year, setYear] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file.");
      return;
    }
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    const formData = new FormData();
    formData.append("department", branch);
    formData.append("programme", programme);
    formData.append("year", year);
    formData.append("file", file);
    try {
      await axios.post(`${host}/dep/api/timetables/`, formData, {
        headers: {
          Authorization: `Token ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      onSuccess();
      onClose();
      setFile(null);
      setProgramme("ALL");
      setYear("ALL");
    } catch (err) {
      setError(
        err?.response?.data?.error || "Upload failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Upload Timetable" centered>
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <Select
          label="Programme"
          data={PROGRAMMES}
          value={programme}
          onChange={setProgramme}
        />
        <Select
          label="Year / Batch"
          data={YEARS}
          value={year}
          onChange={setYear}
        />
        <FileInput
          label="Timetable File"
          placeholder="Choose a PDF or image file"
          accept=".pdf,.png,.jpg,.jpeg"
          value={file}
          onChange={setFile}
          icon={<IconUpload size={14} />}
          required
        />
        <Button
          onClick={handleUpload}
          loading={loading}
          leftIcon={<IconUpload size={16} />}
        >
          Upload
        </Button>
      </Stack>
    </Modal>
  );
}

UploadTimetableModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  branch: PropTypes.string.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

// ─── Main Timetable Component ─────────────────────────────────────────────────
export default function TimetableView({ branch, isHOD, isDeptAdmin }) {
  const [timetables, setTimetables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadModal, setUploadModal] = useState(false);

  const token = localStorage.getItem("authToken");
  const headers = { Authorization: `Token ${token}` };

  const fetchTimetables = async () => {
    setLoading(true);
    try {
      const res = await axios.get(
        `${host}/dep/api/timetables/?department=${branch}`,
        { headers },
      );
      setTimetables(res.data);
    } catch {
      /* silent */
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (id, approve) => {
    try {
      await axios.patch(
        `${host}/dep/api/timetables/${id}/approve/`,
        { approve },
        { headers },
      );
      fetchTimetables();
    } catch (err) {
      alert(err?.response?.data?.detail || "Action failed.");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this timetable?")) return;
    try {
      await axios.delete(`${host}/dep/api/timetables/${id}/delete/`, {
        headers,
      });
      fetchTimetables();
    } catch (err) {
      alert(err?.response?.data?.detail || "Delete failed.");
    }
  };

  useEffect(() => {
    fetchTimetables();
  }, [branch]);

  const approved = timetables.filter((t) => t.is_approved);
  const pending = timetables.filter((t) => !t.is_approved);

  return (
    <Stack spacing="xl">
      <Paper withBorder shadow="sm" p="lg" radius="md">
        <Group position="apart" mb="md">
          <Group spacing="xs">
            <IconCalendar size={22} color="#4c6ef5" />
            <Title order={4} c="blue.7">
              Timetables — {branch}
            </Title>
          </Group>
          {isDeptAdmin && (
            <Button
              size="sm"
              leftIcon={<IconUpload size={16} />}
              onClick={() => setUploadModal(true)}
            >
              Upload Timetable
            </Button>
          )}
        </Group>

        {loading ? (
          <Center>
            <Loader />
          </Center>
        ) : (
          <Stack spacing="md">
            {/* Approved Timetables */}
            <Title order={5} c="green.7">
              ✓ Active Timetables
            </Title>
            {approved.length === 0 ? (
              <Text c="dimmed" size="sm">
                No approved timetables yet.
              </Text>
            ) : (
              <Table striped withBorder withColumnBorders>
                <thead>
                  <tr>
                    <th>Programme</th>
                    <th>Year</th>
                    <th>Uploaded By</th>
                    <th>Approved By</th>
                    <th>Download</th>
                    {(isHOD || isDeptAdmin) && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {approved.map((t) => (
                    <tr key={t.id}>
                      <td>{t.programme}</td>
                      <td>{t.year}</td>
                      <td>{t.uploaded_by_name}</td>
                      <td>{t.approved_by_name}</td>
                      <td>
                        {t.file_url ? (
                          <Tooltip label="Download / View">
                            <ActionIcon
                              component="a"
                              href={t.file_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              color="blue"
                              variant="light"
                            >
                              <IconDownload size={16} />
                            </ActionIcon>
                          </Tooltip>
                        ) : (
                          "—"
                        )}
                      </td>
                      {(isHOD || isDeptAdmin) && (
                        <td>
                          <Group spacing={4}>
                            {isHOD && (
                              <Tooltip label="Revoke approval">
                                <ActionIcon
                                  color="orange"
                                  variant="light"
                                  onClick={() => handleApproval(t.id, false)}
                                >
                                  <IconX size={14} />
                                </ActionIcon>
                              </Tooltip>
                            )}
                            {(isHOD || isDeptAdmin) && (
                              <Tooltip label="Delete">
                                <ActionIcon
                                  color="red"
                                  variant="light"
                                  onClick={() => handleDelete(t.id)}
                                >
                                  <IconX size={14} />
                                </ActionIcon>
                              </Tooltip>
                            )}
                          </Group>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}

            {/* Pending Timetables (HOD/Admin only) */}
            {(isHOD || isDeptAdmin) && (
              <>
                <Divider my="sm" />
                <Group spacing="xs">
                  <IconClock size={18} color="#f59f00" />
                  <Title order={5} c="yellow.7">
                    Pending Approval
                  </Title>
                </Group>
                {pending.length === 0 ? (
                  <Text c="dimmed" size="sm">
                    No timetables awaiting approval.
                  </Text>
                ) : (
                  <Table striped withBorder withColumnBorders>
                    <thead>
                      <tr>
                        <th>Programme</th>
                        <th>Year</th>
                        <th>Uploaded By</th>
                        <th>File</th>
                        {isHOD && <th>Approve</th>}
                        <th>Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pending.map((t) => (
                        <tr key={t.id}>
                          <td>{t.programme}</td>
                          <td>{t.year}</td>
                          <td>{t.uploaded_by_name}</td>
                          <td>
                            {t.file_url ? (
                              <ActionIcon
                                component="a"
                                href={t.file_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                color="blue"
                                variant="light"
                              >
                                <IconDownload size={16} />
                              </ActionIcon>
                            ) : (
                              "—"
                            )}
                          </td>
                          {isHOD && (
                            <td>
                              <Tooltip label="Approve">
                                <ActionIcon
                                  color="green"
                                  variant="filled"
                                  onClick={() => handleApproval(t.id, true)}
                                >
                                  <IconCheck size={14} />
                                </ActionIcon>
                              </Tooltip>
                            </td>
                          )}
                          <td>
                            <Tooltip label="Delete">
                              <ActionIcon
                                color="red"
                                variant="light"
                                onClick={() => handleDelete(t.id)}
                              >
                                <IconX size={14} />
                              </ActionIcon>
                            </Tooltip>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                )}
              </>
            )}
          </Stack>
        )}
      </Paper>

      <UploadTimetableModal
        opened={uploadModal}
        onClose={() => setUploadModal(false)}
        branch={branch}
        onSuccess={fetchTimetables}
      />
    </Stack>
  );
}

TimetableView.propTypes = {
  branch: PropTypes.string.isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
};
