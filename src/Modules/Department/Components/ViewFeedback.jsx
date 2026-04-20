import React, { useEffect, useState } from "react";
import axios from "axios";
import PropTypes from "prop-types";
import {
  Container,
  Title,
  Text,
  Loader,
  Badge,
  Group,
  Button,
  Select,
  Paper,
  Table,
  Modal,
  Stack,
  Textarea,
  Divider,
} from "@mantine/core";
import { host } from "../../../routes/globalRoutes";

const STATUS_COLOR = { Pending: "blue", Resolved: "green", Closed: "gray" };
const RATING_COLOR = { Excellent: "teal", Good: "yellow", Poor: "red" };

export default function ViewFeedback({
  branch,
  isHOD,
  isDeptAdmin,
  selectedRole,
}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  // Removed unused error state
  const [actionLoading, setActionLoading] = useState(null);
  const [statusFilter, setStatusFilter] = useState("Pending");
  const [selectedFeedback, setSelectedFeedback] = useState(null);

  // Form states (for non-admins)
  const [feedbackText, setFeedbackText] = useState("");
  const [rating, setRating] = useState("Good");
  const [formLoading, setFormLoading] = useState(false);

  const authToken = localStorage.getItem("authToken");
  const headers = { Authorization: `Token ${authToken}` };

  const isManagement = isHOD || isDeptAdmin;

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const url = `${host}/dep/api/feedback/?role=${encodeURIComponent(selectedRole || "")}`;
      const response = await axios.get(url, { headers });
      setData(response.data);
    } catch (fetchError) {
      // Optionally, show error to user via alert or notification if needed
      // const errorMsg = fetchError.response?.data || fetchError.message;
      // alert(errorMsg.detail || "Error fetching feedback.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [branch, selectedRole]);

  const handleStatusUpdate = async (feedbackId, newStatus) => {
    setActionLoading(feedbackId);
    // Optimistic Update
    setData((prev) =>
      prev.map((f) => (f.id === feedbackId ? { ...f, status: newStatus } : f)),
    );
    setSelectedFeedback((prev) =>
      prev && prev.id === feedbackId ? { ...prev, status: newStatus } : prev,
    );

    try {
      await axios.patch(
        `${host}/dep/api/feedback/${feedbackId}/update/`,
        { status: newStatus },
        { headers },
      );
    } catch (err) {
      alert(err?.response?.data?.error || "Status update failed.");
      fetchFeedback(); // rollback on failure
    } finally {
      setActionLoading(null);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    try {
      const response = await axios.post(
        `${host}/dep/api/feedback/create/`,
        {
          department: branch,
          rating,
          remark: feedbackText,
        },
        { headers },
      );

      // Add new feedback to list optimistically
      setData([response.data, ...data]);
      setFeedbackText("");
      setRating("Good");
      alert("Feedback submitted successfully!");
    } catch (submitError) {
      const err = submitError.response?.data || submitError.message;
      alert(err.error || err.detail || "Submission failed.");
    } finally {
      setFormLoading(false);
    }
  };

  if (loading) {
    return (
      <Container size="sm" py="xl" style={{ textAlign: "center" }}>
        <Loader size="xl" variant="dots" />
      </Container>
    );
  }

  // Filter data (only for Management view)
  const filteredData = isManagement
    ? data.filter((item) => !statusFilter || item.status === statusFilter)
    : data;

  return (
    <Container size="xl" py="xl">
      {isManagement ? (
        <>
          <Group position="apart" mb="lg">
            <Title order={3} c="blue.7">
              Feedback Dashboard — {branch}
            </Title>
            <Select
              placeholder="Filter by status"
              data={[
                { value: "", label: "All Statuses" },
                { value: "Pending", label: "Pending" },
                { value: "Resolved", label: "Resolved" },
                { value: "Closed", label: "Closed" },
              ]}
              value={statusFilter}
              onChange={setStatusFilter}
              clearable
              style={{ width: 180 }}
            />
          </Group>

          {filteredData.length === 0 ? (
            <Text c="dimmed" ta="center">
              No feedback found for this filter.
            </Text>
          ) : (
            <Table striped highlightOnHover withBorder withColumnBorders>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Rating</th>
                  <th>Submitted By</th>
                  <th>Status</th>
                  <th>Resolved By</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((feedback) => (
                  <tr
                    key={feedback.id}
                    onClick={() => setSelectedFeedback(feedback)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>#{feedback.id}</td>
                    <td>
                      <Badge color={RATING_COLOR[feedback.rating] || "gray"}>
                        {feedback.rating}
                      </Badge>
                    </td>
                    <td>{feedback.submitter_name || "Anonymous"}</td>
                    <td>
                      <Badge color={STATUS_COLOR[feedback.status] || "gray"}>
                        {feedback.status}
                      </Badge>
                    </td>
                    <td>{feedback.resolved_by_name || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </>
      ) : (
        <Stack spacing="xl">
          <Paper withBorder p="xl" radius="md" shadow="xs">
            <Title order={3} mb="md">
              Submit New Feedback
            </Title>
            <form onSubmit={handleFormSubmit}>
              <Stack spacing="md">
                <Textarea
                  label="What's on your mind?"
                  placeholder="Tell us about your experience..."
                  required
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  minRows={3}
                />
                <Select
                  label="Rating"
                  data={["Excellent", "Good", "Poor"]}
                  value={rating}
                  onChange={setRating}
                />
                <Button type="submit" loading={formLoading}>
                  Submit Feedback
                </Button>
              </Stack>
            </form>
          </Paper>

          <Divider label="My Past Feedbacks" labelPosition="center" />

          {data.length === 0 ? (
            <Text c="dimmed" ta="center">
              You haven't submitted any feedback yet.
            </Text>
          ) : (
            <Table striped highlightOnHover withBorder withColumnBorders>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Remark</th>
                  <th>Rating</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => setSelectedFeedback(f)}
                    style={{ cursor: "pointer" }}
                  >
                    <td>{new Date(f.created_at).toLocaleDateString()}</td>
                    <td
                      style={{
                        maxWidth: 300,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {f.remark}
                    </td>
                    <td>
                      <Badge color={RATING_COLOR[f.rating] || "gray"}>
                        {f.rating}
                      </Badge>
                    </td>
                    <td>
                      <Badge color={STATUS_COLOR[f.status] || "gray"}>
                        {f.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Stack>
      )}

      {/* Detail View Modal */}
      <Modal
        opened={!!selectedFeedback}
        onClose={() => setSelectedFeedback(null)}
        title="Feedback Details"
        centered
        size="lg"
      >
        {selectedFeedback && (
          <Stack spacing="sm">
            <Group position="apart">
              <Badge
                color={STATUS_COLOR[selectedFeedback.status] || "gray"}
                size="lg"
              >
                {selectedFeedback.status}
              </Badge>
              <Text size="sm" c="dimmed">
                Submitted:{" "}
                {new Date(selectedFeedback.created_at).toLocaleString()}
              </Text>
            </Group>

            <Paper withBorder p="md" bg="gray.0">
              <Text style={{ whiteSpace: "pre-wrap" }}>
                {selectedFeedback.remark}
              </Text>
            </Paper>

            <Group>
              <Text fw={500}>Rating:</Text>
              <Badge color={RATING_COLOR[selectedFeedback.rating] || "gray"}>
                {selectedFeedback.rating}
              </Badge>
            </Group>

            <Group>
              <Text fw={500}>Submitter:</Text>
              <Text>{selectedFeedback.submitter_name || "Anonymous"}</Text>
            </Group>

            {selectedFeedback.resolved_by_name && (
              <Group>
                <Text fw={500}>Resolved By:</Text>
                <Text>{selectedFeedback.resolved_by_name}</Text>
              </Group>
            )}

            {isManagement && (
              <Group position="right" mt="md">
                {selectedFeedback.status !== "Resolved" && (
                  <Button
                    color="green"
                    loading={actionLoading === selectedFeedback.id}
                    onClick={() =>
                      handleStatusUpdate(selectedFeedback.id, "Resolved")
                    }
                  >
                    Mark as Resolved
                  </Button>
                )}
                {selectedFeedback.status !== "Closed" && (
                  <Button
                    color="gray"
                    loading={actionLoading === selectedFeedback.id}
                    onClick={() =>
                      handleStatusUpdate(selectedFeedback.id, "Closed")
                    }
                  >
                    Close Issue
                  </Button>
                )}
              </Group>
            )}
          </Stack>
        )}
      </Modal>
    </Container>
  );
}

ViewFeedback.propTypes = {
  branch: PropTypes.string.isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
  // Removed unused PropTypes: isFaculty, isStudent
  selectedRole: PropTypes.string,
};
