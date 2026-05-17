import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  Pressable,
  useWindowDimensions,
  ActivityIndicator,
  Alert,
  Modal,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { GradientHero } from "../components/GradientHero";
import { authFetch } from "../services/auth";
import { API_BASE_URL } from "../lib/api";

type UserItem = {
  id: string;
  firstName: string;
  lastName: string;
  employeeId: string;
  username: string;
  email: string;
  roles: string[];
  department: string;
  startDate: string;
  status: "Pending" | "Active" | "Locked" | "Inactive";
};

function mapStatus(raw: string): UserItem["status"] {
  switch (raw?.toLowerCase()) {
    case "active":   return "Active";
    case "pending":  return "Pending";
    case "locked":   return "Locked";
    default:         return "Inactive";
  }
}

const STATUS_STYLES: Record<UserItem["status"], { bg: string; border: string; text: string }> = {
  Active:   { bg: "#DCFCE7", border: "#BBF7D0", text: "#166534" },
  Pending:  { bg: "#FEF3C7", border: "#FDE68A", text: "#92400E" },
  Locked:   { bg: "#FEE2E2", border: "#FECACA", text: "#B91C1C" },
  Inactive: { bg: "#E5E7EB", border: "#D1D5DB", text: "#374151" },
};

const ROLE_BADGE_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  "system_admin": { bg: "#EEF2FF", text: "#4F46E5", border: "#C7D2FE" },
  "system-admin": { bg: "#EEF2FF", text: "#4F46E5", border: "#C7D2FE" },
  "system admin": { bg: "#EEF2FF", text: "#4F46E5", border: "#C7D2FE" },
  "hr":           { bg: "#FFF1F2", text: "#E11D48", border: "#FECDD3" },
  "hr officer":   { bg: "#FFF1F2", text: "#E11D48", border: "#FECDD3" },
  "hr_officer":   { bg: "#FFF1F2", text: "#E11D48", border: "#FECDD3" },
  "manager":      { bg: "#F0F9FF", text: "#0284C7", border: "#BAE6FD" },
  "employee":     { bg: "#FFF7ED", text: "#EA580C", border: "#FFEDD5" },
  "applicant":    { bg: "#F1F5F9", text: "#475569", border: "#E2E8F0" },
};

const AVAILABLE_ROLES = ["System Admin", "HR Officer", "Manager", "Employee", "Applicant"];

export function SystemAdminUsersScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Admin", email: "", role: "system_admin" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  const [search, setSearch] = useState("");
  const [allUsers, setAllUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Form Modal States
  const [showFormModal, setShowFormModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserItem | null>(null);
  const [formFirstName, setFormFirstName] = useState("");
  const [formLastName, setFormLastName] = useState("");
  const [formUsername, setFormUsername] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formDepartment, setFormDepartment] = useState("");
  const [formRoles, setFormRoles] = useState<string[]>([]);

  const fetchUsers = async () => {
    try {
      const res = await authFetch(`${API_BASE_URL}/users`);
      const data = await res.json().catch(() => []);
      if (Array.isArray(data)) {
        setAllUsers(
          data.map((u: any) => ({
            id: u.user_id ?? u.id ?? String(Math.random()),
            firstName: u.first_name ?? "",
            lastName: u.last_name ?? "",
            employeeId: u.employee_id ?? u.username ?? "—",
            username: u.username ?? "—",
            email: u.email ?? "",
            roles: u.role_name ? u.role_name.split(",").map((r: string) => r.trim()) : [u.role ?? "—"],
            department: u.department_name ?? u.department ?? "—",
            startDate: u.created_at
              ? new Date(u.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
              : "—",
            status: mapStatus(u.status ?? u.account_status ?? "inactive"),
          })),
        );
      }
    } catch {
      // leave empty
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const users = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return allUsers;
    return allUsers.filter(
      (u) =>
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(keyword) ||
        u.email.toLowerCase().includes(keyword) ||
        u.roles.some((r) => r.toLowerCase().includes(keyword)) ||
        u.department.toLowerCase().includes(keyword) ||
        u.employeeId.toLowerCase().includes(keyword),
    );
  }, [search, allUsers]);

  const handleOpenAddModal = () => {
    setSelectedUser(null);
    setFormFirstName("");
    setFormLastName("");
    setFormUsername("");
    setFormEmail("");
    setFormDepartment("");
    setFormRoles(["Employee"]);
    setShowFormModal(true);
  };

  const handleOpenEditModal = (user: UserItem) => {
    setSelectedUser(user);
    setFormFirstName(user.firstName);
    setFormLastName(user.lastName);
    setFormUsername(user.username);
    setFormEmail(user.email);
    setFormDepartment(user.department === "—" ? "" : user.department);
    setFormRoles(user.roles);
    setShowFormModal(true);
  };

  const handleSaveUser = () => {
    if (!formFirstName.trim() || !formLastName.trim() || !formEmail.trim() || !formUsername.trim()) {
      Alert.alert("Validation Error", "Please fill in all required fields.");
      return;
    }
    if (formRoles.length === 0) {
      Alert.alert("Validation Error", "Please select at least one role.");
      return;
    }

    if (selectedUser) {
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === selectedUser.id
            ? {
                ...u,
                firstName: formFirstName.trim(),
                lastName: formLastName.trim(),
                username: formUsername.trim(),
                email: formEmail.trim(),
                department: formDepartment.trim() || "—",
                roles: formRoles,
              }
            : u,
        ),
      );
      Alert.alert("Success", "User details updated successfully.");
    } else {
      const newUser: UserItem = {
        id: String(Math.random()),
        firstName: formFirstName.trim(),
        lastName: formLastName.trim(),
        employeeId: "EMP" + Math.floor(1000 + Math.random() * 9000),
        username: formUsername.trim(),
        email: formEmail.trim(),
        roles: formRoles,
        department: formDepartment.trim() || "—",
        startDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        status: "Active",
      };
      setAllUsers((prev) => [newUser, ...prev]);
      Alert.alert("Success", "User created successfully.");
    }
    setShowFormModal(false);
  };

  async function executeLockToggle(user: UserItem, isLocked: boolean) {
    setActionLoading(user.id);
    try {
      const res = await authFetch(`${API_BASE_URL}/users/${user.id}`, {
        method: "PATCH",
        body: JSON.stringify({ account_status: isLocked ? "active" : "locked" }),
      });
      if (res.ok) {
        const newStatus = isLocked ? "Active" : "Locked";
        setAllUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: newStatus } : u));
      } else {
        Alert.alert("Error", "Failed to update account status.");
      }
    } catch {
      Alert.alert("Error", "Network error. Try again.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleLockToggle(user: UserItem) {
    const isLocked = user.status === "Locked";
    const action = isLocked ? "unlock" : "lock";
    Alert.alert(
      isLocked ? "Unlock Account" : "Lock Account",
      `Are you sure you want to ${action} ${user.firstName} ${user.lastName}'s account?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: isLocked ? "Unlock" : "Lock",
          style: isLocked ? "default" : "destructive",
          onPress: () => executeLockToggle(user, isLocked),
        },
      ],
    );
  }

  async function executeReactivate(user: UserItem) {
    setActionLoading(user.id);
    try {
      const res = await authFetch(`${API_BASE_URL}/users/${user.id}/reactivate`, {
        method: "PATCH",
      });
      if (res.ok) {
        setAllUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, status: "Active" } : u));
      } else {
        Alert.alert("Error", "Failed to reactivate account.");
      }
    } catch {
      Alert.alert("Error", "Network error. Try again.");
    } finally {
      setActionLoading(null);
    }
  }

  async function handleReactivate(user: UserItem) {
    Alert.alert(
      "Reactivate Account",
      `Reactivate ${user.firstName} ${user.lastName}'s account?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reactivate",
          onPress: () => executeReactivate(user),
        },
      ],
    );
  }

  async function handleResendInvite(user: UserItem) {
    Alert.alert(
      "Resend Invite",
      `Resend activation email to ${user.email}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: async () => {
            setActionLoading(user.id);
            try {
              const res = await authFetch(`${API_BASE_URL}/users/${user.id}/resend-invite`, {
                method: "PATCH",
              });
              if (res.ok) {
                Alert.alert("Sent", `Invite email sent to ${user.email}.`);
              } else {
                const data = await res.json().catch(() => ({}));
                Alert.alert("Error", data?.message || "Failed to resend invite.");
              }
            } catch {
              Alert.alert("Error", "Network error. Try again.");
            } finally {
              setActionLoading(null);
            }
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar role="system_admin" userName={session.name} email={session.email} activeScreen="Users" navigation={navigation} />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu role="system_admin" userName={session.name} email={session.email} activeScreen="Users" navigation={navigation} />
          )}

          <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Hero */}
            <GradientHero style={styles.heroCard}>
              <Text style={[styles.eyebrow, { color: "rgba(255,255,255,0.75)" }]}>System Admin</Text>
              <Text style={[styles.title, { color: "#FFFFFF" }]}>User Management</Text>
              <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.78)" }]}>
                Create accounts, assign multiple roles, manage invite links, and control activation status.
              </Text>
            </GradientHero>

            {/* Users Table */}
            <View style={styles.tableCard}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                <Text style={styles.sectionTitle}>Users</Text>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Pressable
                    style={{ backgroundColor: "#2563EB", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginRight: 8 }}
                    onPress={handleOpenAddModal}
                  >
                    <Text style={{ color: "#FFFFFF", fontSize: 12, fontWeight: "700" }}>+ Add User</Text>
                  </Pressable>
                  <Pressable
                    style={{ backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8 }}
                    onPress={() => { setLoading(true); fetchUsers(); }}
                  >
                    <Text style={{ color: "#1D4ED8", fontSize: 12, fontWeight: "700" }}>↻ Refresh</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.searchBox}>
                <Ionicons name="search-outline" size={18} color="#64748B" style={styles.searchIcon} />
                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Search by name, email, role..."
                  placeholderTextColor="#94A3B8"
                  style={styles.searchInput}
                />
              </View>

              {loading && (
                <View style={{ alignItems: "center", paddingVertical: 32 }}>
                  <ActivityIndicator color="#2563EB" />
                  <Text style={{ color: "#94A3B8", marginTop: 10, fontSize: 13 }}>Loading users...</Text>
                </View>
              )}
              {!loading && users.length === 0 && (
                <View style={{ alignItems: "center", paddingVertical: 32 }}>
                  <Text style={{ color: "#94A3B8", fontSize: 14 }}>
                    {allUsers.length === 0 ? "No users found." : "No results for your search."}
                  </Text>
                </View>
              )}

              {!loading &&
                users.map((user) => {
                  const ss = STATUS_STYLES[user.status];
                  const isActing = actionLoading === user.id;
                  return (
                    <View key={user.id} style={styles.userCard}>
                      <View style={styles.userTop}>
                        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE", alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                          <Text style={{ color: "#1D4ED8", fontWeight: "800", fontSize: 15 }}>
                            {(user.firstName.charAt(0) || user.email.charAt(0)).toUpperCase()}
                          </Text>
                        </View>
                        <View style={styles.userInfo}>
                          <Text style={styles.userName}>{user.firstName} {user.lastName}</Text>
                          <Text style={styles.userMeta}>Dept: {user.department}</Text>
                          <Text style={[styles.userMeta, { color: "#94A3B8" }]}>{user.email}</Text>
                          
                          {/* Multiple Role Badges */}
                          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 6, marginBottom: 2 }}>
                            {user.roles.map((r, idx) => {
                              const norm = r.toLowerCase().trim();
                              const style = ROLE_BADGE_STYLES[norm] ?? { bg: "#F3F4F6", text: "#374151", border: "#E5E7EB" };
                              return (
                                <View key={idx} style={{ backgroundColor: style.bg, borderColor: style.border, borderWidth: 1, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                                  <Text style={{ color: style.text, fontSize: 9, fontWeight: "700", textTransform: "uppercase" }}>{r}</Text>
                                </View>
                              );
                            })}
                          </View>
                        </View>
                        <View style={{ alignItems: "flex-end" }}>
                          <View style={{ backgroundColor: ss.bg, borderColor: ss.border, borderWidth: 1, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 4 }}>
                            <Text style={{ color: ss.text, fontSize: 11, fontWeight: "800" }}>{user.status}</Text>
                          </View>
                          <Text style={{ color: "#94A3B8", fontSize: 10, marginTop: 6 }}>{user.startDate}</Text>
                        </View>
                      </View>

                      {isActing ? (
                        <ActivityIndicator color="#2563EB" style={{ marginTop: 8 }} />
                      ) : (
                        <View style={styles.userBottom}>
                          <Pressable style={styles.smallButton} onPress={() => handleOpenEditModal(user)}>
                            <Text style={styles.smallButtonText}>Edit</Text>
                          </Pressable>
                          {(user.status === "Active" || user.status === "Locked") && (
                            <Pressable
                              style={[styles.smallButton, user.status === "Locked" && { backgroundColor: "#DCFCE7", borderColor: "#BBF7D0" }]}
                              onPress={() => handleLockToggle(user)}
                            >
                              <Text style={[styles.smallButtonText, user.status === "Locked" && { color: "#166534" }]}>
                                {user.status === "Locked" ? "Unlock" : "Lock"}
                              </Text>
                            </Pressable>
                          )}
                          {(user.status === "Inactive" || user.status === "Locked") && (
                            <Pressable style={styles.smallButton} onPress={() => handleReactivate(user)}>
                              <Text style={styles.smallButtonText}>Reactivate</Text>
                            </Pressable>
                          )}
                          {user.status === "Pending" && (
                            <Pressable style={styles.smallButton} onPress={() => handleResendInvite(user)}>
                              <Text style={styles.smallButtonText}>Resend Invite</Text>
                            </Pressable>
                          )}
                        </View>
                      )}
                    </View>
                  );
                })}

              {!loading && (
                <View style={{ paddingTop: 8 }}>
                  <Text style={{ color: "#94A3B8", fontSize: 11, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.7 }}>
                    Showing {users.length} of {allUsers.length} users
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* Add / Edit User Form Modal */}
      <Modal visible={showFormModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>{selectedUser ? "Edit User Details" : "Provision New User"}</Text>
              <Pressable onPress={() => setShowFormModal(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color="#475569" />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, paddingVertical: 12 }}>
              <Text style={styles.label}>First Name *</Text>
              <TextInput value={formFirstName} onChangeText={setFormFirstName} placeholder="First Name" placeholderTextColor="#94A3B8" style={styles.input} />

              <Text style={styles.label}>Last Name *</Text>
              <TextInput value={formLastName} onChangeText={setFormLastName} placeholder="Last Name" placeholderTextColor="#94A3B8" style={styles.input} />

              <Text style={styles.label}>Username *</Text>
              <TextInput value={formUsername} onChangeText={setFormUsername} placeholder="Username" placeholderTextColor="#94A3B8" style={styles.input} />

              <Text style={styles.label}>Email Address *</Text>
              <TextInput value={formEmail} keyboardType="email-address" onChangeText={setFormEmail} placeholder="email@company.com" placeholderTextColor="#94A3B8" style={styles.input} />

              <Text style={styles.label}>Department Name</Text>
              <TextInput value={formDepartment} onChangeText={setFormDepartment} placeholder="e.g. Engineering" placeholderTextColor="#94A3B8" style={styles.input} />

              <Text style={styles.label}>Role Assignments (Select Multiple) *</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4, marginBottom: 20 }}>
                {AVAILABLE_ROLES.map((roleName) => {
                  const isChecked = formRoles.includes(roleName);
                  return (
                    <Pressable
                      key={roleName}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 10,
                        backgroundColor: isChecked ? "#EFF6FF" : "#F3F4F6",
                        borderWidth: 1,
                        borderColor: isChecked ? "#BFDBFE" : "#E5E7EB",
                      }}
                      onPress={() => {
                        if (isChecked) {
                          setFormRoles((prev) => prev.filter((r) => r !== roleName));
                        } else {
                          setFormRoles((prev) => [...prev, roleName]);
                        }
                      }}
                    >
                      <Ionicons
                        name={isChecked ? "checkbox" : "square-outline"}
                        size={16}
                        color={isChecked ? "#1D4ED8" : "#64748B"}
                        style={{ marginRight: 6 }}
                      />
                      <Text style={{ fontSize: 13, fontWeight: "600", color: isChecked ? "#1D4ED8" : "#475569" }}>{roleName}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </ScrollView>

            <View style={styles.formFooter}>
              <Pressable style={styles.cancelBtn} onPress={() => setShowFormModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={handleSaveUser}>
                <Text style={styles.saveBtnText}>Save User</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

export default SystemAdminUsersScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F1F5F9" },
  layout: { flex: 1, flexDirection: "row", backgroundColor: "#F1F5F9" },
  mainContent: { flex: 1, backgroundColor: "#F1F5F9" },
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  content: { padding: 16, paddingBottom: 28 },
  heroCard: {
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 20, padding: 20, marginBottom: 16,
  },
  eyebrow: { fontSize: 12, fontWeight: "800", color: "#2563EB", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 8 },
  title: { fontSize: 24, fontWeight: "800", color: "#0F172A", marginBottom: 8 },
  subtitle: { fontSize: 14, lineHeight: 22, color: "#64748B" },
  tableCard: {
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 20, padding: 18,
  },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  searchBox: {
    height: 46, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 14,
    backgroundColor: "#F8FAFC", flexDirection: "row", alignItems: "center",
    paddingHorizontal: 12, marginBottom: 14,
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: "#0F172A", fontSize: 14 },
  userCard: {
    borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 16, padding: 14,
    backgroundColor: "#FFFFFF", marginBottom: 12,
  },
  userTop: { flexDirection: "row", alignItems: "flex-start", marginBottom: 8 },
  userInfo: { flex: 1, paddingRight: 8 },
  userName: { fontSize: 15, fontWeight: "800", color: "#0F172A", marginBottom: 3 },
  userMeta: { fontSize: 12, lineHeight: 18, color: "#64748B" },
  userBottom: { flexDirection: "row", flexWrap: "wrap", marginTop: 4 },
  smallButton: {
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8,
    marginRight: 8, marginBottom: 6,
  },
  smallButtonText: { color: "#1D4ED8", fontSize: 12, fontWeight: "700" },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    height: "85%",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 20,
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 12,
    marginBottom: 8,
  },
  formTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },
  label: {
    fontSize: 12,
    fontWeight: "800",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 6,
    marginTop: 10,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 14,
    color: "#0F172A",
    backgroundColor: "#F8FAFC",
    marginBottom: 6,
  },
  formFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 14,
    marginTop: 8,
  },
  cancelBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#475569",
  },
  saveBtn: {
    flex: 2,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#2563EB",
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  modalOverlaySwitch: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalCard: {
    width: "100%",
    maxWidth: 360,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    color: "#111827",
    fontSize: 18,
    fontWeight: "700",
  },
});
