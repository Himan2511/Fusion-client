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
  Modal,
  TextInput,
  Textarea,
  NumberInput,
  Select,
  Text,
  Loader,
  Center,
  Stack,
  ActionIcon,
  Tooltip,
  Divider,
  Alert,
} from "@mantine/core";
import {
  IconPackage,
  IconPlus,
  IconCheck,
  IconX,
  IconAlertCircle,
  IconSend,
} from "@tabler/icons-react";
import { host } from "../../../routes/globalRoutes";

const STATUS_COLOR = {
  Pending: "yellow",
  HOD_Pending: "orange",
  Approved: "blue",
  Issued: "green",
  Returned: "teal",
  Rejected: "red",
};

// ─── Faculty: Request Item Modal ─────────────────────────────────────────────
function RequestModal({ opened, onClose, items, onSuccess }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [qty, setQty] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!selectedItem) {
      setError("Please select an item.");
      return;
    }
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    try {
      await axios.post(
        `${host}/dep/api/stock-requests/`,
        {
          stock_item: selectedItem,
          quantity_requested: qty,
          purpose,
        },
        { headers: { Authorization: `Token ${token}` } },
      );
      onSuccess();
      onClose();
      setSelectedItem(null);
      setQty(1);
      setPurpose("");
    } catch (err) {
      setError(err?.response?.data?.error || "Request failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title="Request Stock Item"
      centered
    >
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <Select
          label="Select Item"
          placeholder="Choose a stock item"
          data={items.map((i) => ({
            value: String(i.id),
            label: `${i.name} (Available: ${i.quantity})`,
          }))}
          value={selectedItem}
          onChange={setSelectedItem}
          required
        />
        <NumberInput
          label="Quantity"
          value={qty}
          onChange={setQty}
          min={1}
          required
        />
        <Textarea
          label="Purpose"
          placeholder="Why do you need this item?"
          value={purpose}
          onChange={(e) => setPurpose(e.target.value)}
          minRows={2}
        />
        <Button
          onClick={handleSubmit}
          loading={loading}
          leftIcon={<IconSend size={16} />}
        >
          Submit Request
        </Button>
      </Stack>
    </Modal>
  );
}

RequestModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number,
      name: PropTypes.string,
      quantity: PropTypes.number,
    }),
  ).isRequired,
  onSuccess: PropTypes.func.isRequired,
};

// ─── Faculty: Return Item Modal ─────────────────────────────────────────────
function ReturnModal({ opened, onClose, request, onSuccess }) {
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    try {
      await axios.patch(
        `${host}/dep/api/stock-requests/${request.id}/action/`,
        {
          action: "return",
          return_quantity: qty,
        },
        { headers: { Authorization: `Token ${token}` } },
      );
      onSuccess();
      onClose();
      setQty(1);
    } catch (err) {
      setError(err?.response?.data?.error || "Return failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const remaining = request
    ? request.quantity_requested - request.quantity_returned
    : 0;

  return (
    <Modal opened={opened} onClose={onClose} title="Return Stock Item" centered>
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <Text>
          You are returning: <b>{request?.stock_item_name}</b>
        </Text>
        <Text size="sm" c="dimmed">
          Max returnable quantity: {remaining}
        </Text>
        <NumberInput
          label="Quantity to return"
          value={qty}
          onChange={setQty}
          min={1}
          max={remaining}
          required
        />
        <Button
          onClick={handleSubmit}
          loading={loading}
          color="teal"
          leftIcon={<IconCheck size={16} />}
        >
          Confirm Return
        </Button>
      </Stack>
    </Modal>
  );
}

ReturnModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  request: PropTypes.shape({
    id: PropTypes.number,
    stock_item_name: PropTypes.string,
    quantity_requested: PropTypes.number,
    quantity_returned: PropTypes.number,
  }),
  onSuccess: PropTypes.func.isRequired,
};

// ─── DeptAdmin: Add Stock Item Modal ─────────────────────────────────────────
function AddItemModal({ opened, onClose, branch, onSuccess }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [qty, setQty] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!name) {
      setError("Name is required.");
      return;
    }
    setLoading(true);
    setError("");
    const token = localStorage.getItem("authToken");
    try {
      await axios.post(
        `${host}/dep/api/stock/`,
        {
          department: branch,
          name,
          description: desc,
          quantity: qty,
        },
        { headers: { Authorization: `Token ${token}` } },
      );
      onSuccess();
      onClose();
      setName("");
      setDesc("");
      setQty(0);
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to add item.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Add Stock Item" centered>
      <Stack spacing="sm">
        {error && (
          <Alert icon={<IconAlertCircle size={16} />} color="red">
            {error}
          </Alert>
        )}
        <TextInput
          label="Item Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Textarea
          label="Description"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          minRows={2}
        />
        <NumberInput
          label="Initial Quantity"
          value={qty}
          onChange={setQty}
          min={0}
        />
        <Button
          onClick={handleSubmit}
          loading={loading}
          leftIcon={<IconPlus size={16} />}
        >
          Add Item
        </Button>
      </Stack>
    </Modal>
  );
}

AddItemModal.propTypes = {
  opened: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  branch: PropTypes.string.isRequired,
  onSuccess: PropTypes.func.isRequired,
};

// ─── Action row for DeptAdmin/HOD ────────────────────────────────────────────
function RequestActionRow({ req, isHOD, isDeptAdmin, onAction }) {
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState("");

  const doAction = async (action) => {
    setLoading(action);
    const token = localStorage.getItem("authToken");
    try {
      await axios.patch(
        `${host}/dep/api/stock-requests/${req.id}/action/`,
        { action, remarks },
        { headers: { Authorization: `Token ${token}` } },
      );
      onAction();
    } catch (err) {
      alert(err?.response?.data?.error || "Action failed.");
    } finally {
      setLoading("");
    }
  };

  return (
    <tr>
      <td>{req.stock_item_name}</td>
      <td>{req.requested_by_name}</td>
      <td>{req.quantity_requested}</td>
      <td>
        <Badge color={STATUS_COLOR[req.status] || "gray"}>{req.status}</Badge>
      </td>
      <td style={{ maxWidth: 200 }}>{req.purpose || "—"}</td>
      <td>
        <Stack spacing={4}>
          <TextInput
            placeholder="Remarks (optional)"
            size="xs"
            value={remarks}
            onChange={(e) => setRemarks(e.target.value)}
          />
          <Group spacing={4}>
            {isDeptAdmin && req.status === "Pending" && (
              <Tooltip label="Forward to HOD">
                <Button
                  size="xs"
                  color="orange"
                  loading={loading === "forward_hod"}
                  onClick={() => doAction("forward_hod")}
                >
                  Send to HOD
                </Button>
              </Tooltip>
            )}
            {isDeptAdmin && req.status === "Approved" && (
              <Tooltip label="Issue item to faculty">
                <Button
                  size="xs"
                  color="green"
                  loading={loading === "issue"}
                  onClick={() => doAction("issue")}
                >
                  Issue
                </Button>
              </Tooltip>
            )}
            {isHOD &&
              (req.status === "Pending" || req.status === "HOD_Pending") && (
                <>
                  <Tooltip label="Approve">
                    <ActionIcon
                      color="green"
                      variant="filled"
                      loading={loading === "approve"}
                      onClick={() => doAction("approve")}
                    >
                      <IconCheck size={14} />
                    </ActionIcon>
                  </Tooltip>
                  <Tooltip label="Reject">
                    <ActionIcon
                      color="red"
                      variant="filled"
                      loading={loading === "reject"}
                      onClick={() => doAction("reject")}
                    >
                      <IconX size={14} />
                    </ActionIcon>
                  </Tooltip>
                </>
              )}
          </Group>
        </Stack>
      </td>
    </tr>
  );
}

RequestActionRow.propTypes = {
  req: PropTypes.shape({
    id: PropTypes.number,
    stock_item_name: PropTypes.string,
    requested_by_name: PropTypes.string,
    quantity_requested: PropTypes.number,
    quantity_returned: PropTypes.number,
    purpose: PropTypes.string,
    status: PropTypes.string,
    hod_remarks: PropTypes.string,
  }).isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
  onAction: PropTypes.func.isRequired,
};

// ─── Main Stock Component ─────────────────────────────────────────────────────
export default function StockInventory({
  branch,
  isHOD,
  isDeptAdmin,
  isFaculty,
}) {
  const [items, setItems] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [loadingReqs, setLoadingReqs] = useState(true);
  const [addModal, setAddModal] = useState(false);
  const [requestModal, setRequestModal] = useState(false);
  const [returnReq, setReturnReq] = useState(null);

  const token = localStorage.getItem("authToken");
  const headers = { Authorization: `Token ${token}` };

  const fetchItems = async () => {
    setLoadingItems(true);
    try {
      const res = await axios.get(`${host}/dep/api/stock/`, { headers });
      setItems(res.data.filter((i) => i.department === branch));
    } catch {
      /* silent */
    } finally {
      setLoadingItems(false);
    }
  };

  const fetchRequests = async () => {
    setLoadingReqs(true);
    try {
      const res = await axios.get(`${host}/dep/api/stock-requests/`, {
        headers,
      });
      setRequests(res.data.filter((r) => r.stock_item_dept === branch));
    } catch {
      /* silent */
    } finally {
      setLoadingReqs(false);
    }
  };

  useEffect(() => {
    fetchItems();
    fetchRequests();
  }, [branch]);

  return (
    <Stack spacing="xl">
      {/* Inventory Section */}
      <Paper withBorder shadow="sm" p="lg" radius="md">
        <Group position="apart" mb="md">
          <Group spacing="xs">
            <IconPackage size={22} color="#4c6ef5" />
            <Title order={4} c="blue.7">
              Department Inventory
            </Title>
          </Group>
          {isDeptAdmin && (
            <Button
              size="sm"
              leftIcon={<IconPlus size={16} />}
              onClick={() => setAddModal(true)}
            >
              Add Item
            </Button>
          )}
          {isFaculty && (
            <Button
              size="sm"
              color="teal"
              leftIcon={<IconSend size={16} />}
              onClick={() => setRequestModal(true)}
            >
              Request Item
            </Button>
          )}
        </Group>

        {loadingItems ? (
          <Center>
            <Loader />
          </Center>
        ) : items.length === 0 ? (
          <Text c="dimmed" ta="center">
            No stock items recorded for {branch}.
          </Text>
        ) : (
          <Table striped highlightOnHover withBorder withColumnBorders>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Description</th>
                <th>Available Qty</th>
                <th>Added By</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Text fw={500}>{item.name}</Text>
                  </td>
                  <td>
                    <Text c="dimmed" size="sm">
                      {item.description || "—"}
                    </Text>
                  </td>
                  <td>
                    <Badge
                      color={
                        item.quantity === 0
                          ? "red"
                          : item.quantity < 5
                            ? "orange"
                            : "green"
                      }
                    >
                      {item.quantity}
                    </Badge>
                  </td>
                  <td>{item.added_by_name}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Paper>

      {/* Requests Section (not for students) */}
      {(isHOD || isDeptAdmin || isFaculty) && (
        <Paper withBorder shadow="sm" p="lg" radius="md">
          <Title order={4} mb="md" c="blue.7">
            {isFaculty && !isHOD && !isDeptAdmin
              ? "My Stock Requests"
              : "Stock Requests"}
          </Title>
          <Divider mb="md" />
          {loadingReqs ? (
            <Center>
              <Loader />
            </Center>
          ) : requests.length === 0 ? (
            <Text c="dimmed" ta="center">
              No requests found.
            </Text>
          ) : isHOD || isDeptAdmin ? (
            <Table
              striped
              withBorder
              withColumnBorders
              style={{ overflowX: "auto" }}
            >
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Requested By</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Purpose</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <RequestActionRow
                    key={req.id}
                    req={req}
                    isHOD={isHOD}
                    isDeptAdmin={isDeptAdmin}
                    onAction={() => {
                      fetchItems();
                      fetchRequests();
                    }}
                  />
                ))}
              </tbody>
            </Table>
          ) : (
            <Table striped withBorder withColumnBorders>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th>Returned</th>
                  <th>Purpose</th>
                  <th>Status</th>
                  <th>HOD Remarks</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((req) => (
                  <tr key={req.id}>
                    <td>{req.stock_item_name}</td>
                    <td>{req.quantity_requested}</td>
                    <td>{req.quantity_returned}</td>
                    <td>{req.purpose || "—"}</td>
                    <td>
                      <Badge color={STATUS_COLOR[req.status] || "gray"}>
                        {req.status}
                      </Badge>
                    </td>
                    <td>{req.hod_remarks || "—"}</td>
                    <td>
                      {req.status === "Issued" && (
                        <Button
                          size="xs"
                          color="teal"
                          onClick={() => setReturnReq(req)}
                        >
                          Return Item
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Paper>
      )}

      <AddItemModal
        opened={addModal}
        onClose={() => setAddModal(false)}
        branch={branch}
        onSuccess={fetchItems}
      />
      <RequestModal
        opened={requestModal}
        onClose={() => setRequestModal(false)}
        items={items}
        onSuccess={() => {
          fetchItems();
          fetchRequests();
        }}
      />
      <ReturnModal
        opened={!!returnReq}
        onClose={() => setReturnReq(null)}
        request={returnReq}
        onSuccess={() => {
          fetchItems();
          fetchRequests();
        }}
      />
    </Stack>
  );
}

StockInventory.propTypes = {
  branch: PropTypes.string.isRequired,
  isHOD: PropTypes.bool,
  isDeptAdmin: PropTypes.bool,
  isFaculty: PropTypes.bool,
};
