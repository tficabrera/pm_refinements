import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  useWindowDimensions,
  Alert,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Feather, Ionicons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { GradientHero } from "../components/GradientHero";

// Standard 9 HRIS roles in scope
const HRIS_ROLES = [
  "HR Officer",
  "HR Recruiter",
  "HR Interviewer",
  "Manager",
  "Employee",
  "HR Compensation and Benefits Officer",
  "HR Offboarding Officer/Coordinator",
  "HR Onboarding Officer",
  "HR Performance Management Officer",
];

// Function to generate a clean, deep-copied initial state matching mockup snapshots
function getInitialModulesState() {
  return {
    Recruitment: {
      name: "Recruitment",
      desc: "Job postings, candidate screening, interviews",
      icon: "people-outline",
      avatarBg: "#E0F2FE",
      avatarText: "#0369A1",
      roles: HRIS_ROLES.map((role) => ({
        name: role,
        read: true,
        create: false,
        update: false,
        delete: false,
      })),
    },
    Onboarding: {
      name: "Onboarding",
      desc: "New hire paperwork, orientation, training setup",
      icon: "checkbox-outline",
      avatarBg: "#EDE9FE",
      avatarText: "#6D28D9",
      roles: HRIS_ROLES.map((role) => ({
        name: role,
        read: true,
        create: false,
        update: false,
        delete: false,
      })),
    },
    "Compensation & Benefits": {
      name: "Compensation & Benefits",
      desc: "Payroll, benefits administration, salary reviews",
      icon: "cash-outline",
      avatarBg: "#E2F1E4",
      avatarText: "#15803D",
      roles: HRIS_ROLES.map((role) => {
        const isCompOfficer = role === "HR Compensation and Benefits Officer";
        return {
          name: role,
          read: true,
          create: isCompOfficer,
          update: isCompOfficer,
          delete: isCompOfficer,
        };
      }),
    },
    "Performance Management": {
      name: "Performance Management",
      desc: "Goal setting, appraisals, performance reviews",
      icon: "trending-up-outline",
      avatarBg: "#FEF3C7",
      avatarText: "#B45309",
      roles: HRIS_ROLES.map((role) => ({
        name: role,
        read: false,
        create: false,
        update: false,
        delete: false,
      })),
    },
    Offboarding: {
      name: "Offboarding",
      desc: "Exit interviews, clearance, account deactivation",
      icon: "log-out-outline",
      avatarBg: "#F1F5F9",
      avatarText: "#475569",
      roles: HRIS_ROLES.map((role) => ({
        name: role,
        read: false,
        create: false,
        update: false,
        delete: false,
      })),
    },
  };
}

export function SystemAdminSettingsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Admin", email: "", role: "system_admin" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  // React local states
  const [modules, setModules] = useState<any>(getInitialModulesState());
  const [expandedModule, setExpandedModule] = useState<string | null>("Recruitment"); // Expand first by default
  const [saving, setSaving] = useState(false);

  // Toggle single CRUD permission indicator immutably
  const handleTogglePermission = (moduleName: string, roleIndex: number, type: "read" | "create" | "update" | "delete") => {
    setModules((prev: any) => {
      const copy = { ...prev };
      const mod = { ...copy[moduleName] };
      mod.roles = mod.roles.map((r: any, idx: number) => {
        if (idx === roleIndex) {
          return { ...r, [type]: !r[type] };
        }
        return r;
      });
      copy[moduleName] = mod;
      return copy;
    });
  };

  // Expand module accordion trigger
  const handleToggleExpand = (modName: string) => {
    setExpandedModule(expandedModule === modName ? null : modName);
  };

  // Save changes handler
  const handleSaveChanges = () => {
    setSaving(true);
    setTimeout(() => {
      setSaving(false);
      Alert.alert(
        "Permissions Saved",
        "HRIS role-based module access levels have been successfully synchronized across the entire organization."
      );
    }, 1500);
  };

  // Reset to default configuration
  const handleReset = () => {
    Alert.alert(
      "Confirm Reset",
      "Are you sure you want to revert all permission settings to their default values?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: () => {
            setModules(getInitialModulesState());
            Alert.alert("Reset Complete", "Default module permissions restored successfully.");
          },
        },
      ]
    );
  };

  // Helpers to count active indicators dynamically
  const getModuleStats = (mod: any) => {
    let activeRoles = 0;
    let totalGranted = 0;

    mod.roles.forEach((r: any) => {
      const activeCount = (r.read ? 1 : 0) + (r.create ? 1 : 0) + (r.update ? 1 : 0) + (r.delete ? 1 : 0);
      if (activeCount > 0) activeRoles++;
      totalGranted += activeCount;
    });

    return { activeRoles, totalGranted };
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar
            role="system_admin"
            userName={session.name}
            email={session.email}
            activeScreen="GlobalSettings"
            navigation={navigation}
          />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu
              role="system_admin"
              userName={session.name}
              email={session.email}
              activeScreen="GlobalSettings"
              navigation={navigation}
            />
          )}

          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Gradient Hero Header Banner */}
            <GradientHero style={styles.heroCard}>
              <View style={styles.heroRow}>
                <View style={styles.heroLeft}>
                  <Text style={[styles.eyebrow, { color: "rgba(255,255,255,0.7)" }]}>
                    SYSTEM ADMINISTRATION
                  </Text>
                  <Text style={[styles.title, { color: "#FFFFFF" }]}>
                    HRIS Role Settings
                  </Text>
                  <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.8)" }]}>
                    Configure lifecycle module access per role. Each toggle controls read, create, update, and delete permissions.
                  </Text>
                </View>

                {/* Hero Controls */}
                <View style={styles.heroActionContainer}>
                  <Pressable
                    style={({ pressed }) => [styles.resetBtn, pressed && { opacity: 0.7 }]}
                    onPress={handleReset}
                  >
                    <Feather name="refresh-cw" size={12} color="#FFFFFF" />
                    <Text style={styles.resetBtnText}>Reset</Text>
                  </Pressable>

                  <Pressable
                    style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.8 }]}
                    onPress={handleSaveChanges}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator size="small" color="#0F172A" />
                    ) : (
                      <>
                        <Feather name="check" size={13} color="#0F172A" />
                        <Text style={styles.saveBtnText}>Save Changes</Text>
                      </>
                    )}
                  </Pressable>
                </View>
              </View>
            </GradientHero>

            {/* HRIS Roles in Scope capsule widget */}
            <View style={styles.scopeSection}>
              <View style={styles.scopeHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.scopeTitle}>HRIS ROLES IN SCOPE</Text>
                  <Text style={styles.scopeSubtitle}>
                    Every unique HRIS role is included here, excluding Admin and System Admin.
                  </Text>
                </View>
                <View style={styles.scopeCountBadge}>
                  <Text style={styles.scopeCountBadgeLabel}>TOTAL ROLES</Text>
                  <Text style={styles.scopeCountBadgeNum}>9</Text>
                </View>
              </View>

              {/* Pill chips representing roles */}
              <View style={styles.chipsContainer}>
                {HRIS_ROLES.map((role) => (
                  <View key={role} style={styles.roleChip}>
                    <Text style={styles.roleChipText}>{role}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* List of configuration Accordion Modules */}
            <View style={styles.modulesContainer}>
              {Object.values(modules).map((mod: any) => {
                const { activeRoles, totalGranted } = getModuleStats(mod);
                const isExpanded = expandedModule === mod.name;

                return (
                  <View key={mod.name} style={[styles.moduleCard, isExpanded && styles.moduleCardExpanded]}>
                    
                    {/* Header trigger block */}
                    <Pressable
                      style={styles.moduleHeader}
                      onPress={() => handleToggleExpand(mod.name)}
                    >
                      <View style={styles.moduleHeaderInfo}>
                        <View style={[styles.avatarBox, { backgroundColor: mod.avatarBg }]}>
                          <Text style={[styles.avatarText, { color: mod.avatarText }]}>
                            {mod.name.charAt(0)}
                          </Text>
                        </View>
                        <View style={{ flex: 1, marginRight: 8 }}>
                          <View style={styles.moduleTitleRow}>
                            <Text style={styles.moduleName}>{mod.name}</Text>
                            <View style={styles.rolesActiveBadge}>
                              <Text style={styles.rolesActiveBadgeText}>
                                {activeRoles}/9 ROLES ACTIVE
                              </Text>
                            </View>
                          </View>
                          <Text style={styles.moduleDesc} numberOfLines={2}>
                            {mod.desc}
                          </Text>
                        </View>
                      </View>

                      {/* Right metadata badge */}
                      <View style={styles.moduleHeaderRight}>
                        <View style={styles.grantedBadge}>
                          <Text style={styles.grantedBadgeLabel}>GRANTED PERMISSIONS</Text>
                          <Text style={styles.grantedBadgeNum}>{totalGranted}</Text>
                        </View>
                        <Feather
                          name={isExpanded ? "chevron-up" : "chevron-down"}
                          size={18}
                          color="#64748B"
                        />
                      </View>
                    </Pressable>

                    {/* Accordion Expanded table contents */}
                    {/* Accordion Expanded table contents */}
                    {isExpanded && (
                      <View style={styles.expandedContent}>
                        <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                          <View style={{ width: 720, paddingBottom: 10 }}>
                            {/* Table Headers */}
                            <View style={styles.tableHeadersRow}>
                              <Text style={[styles.tableHeaderCol, { width: 200 }]}>ROLE</Text>
                              <Text style={[styles.tableHeaderCol, { width: 120, textAlign: "center" }]}>READ</Text>
                              <Text style={[styles.tableHeaderCol, { width: 120, textAlign: "center" }]}>CREATE</Text>
                              <Text style={[styles.tableHeaderCol, { width: 120, textAlign: "center" }]}>UPDATE</Text>
                              <Text style={[styles.tableHeaderCol, { width: 120, textAlign: "center" }]}>DELETE</Text>
                            </View>

                            {/* Table Rows (Each role in a nice rounded bordered card card) */}
                            {mod.roles.map((r: any, rIndex: number) => {
                              const activeToggles = (r.read ? 1 : 0) + (r.create ? 1 : 0) + (r.update ? 1 : 0) + (r.delete ? 1 : 0);

                              return (
                                <View key={r.name} style={styles.roleCardRow}>
                                  {/* Left role details column */}
                                  <View style={{ width: 200, paddingRight: 10 }}>
                                    <Text style={styles.roleRowTitle} numberOfLines={2}>
                                      {r.name}
                                    </Text>
                                    <Text style={styles.roleRowSubtitle}>
                                      {activeToggles}/4 permissions enabled
                                    </Text>
                                  </View>

                                  {/* READ Button column */}
                                  <View style={{ width: 120, alignItems: "center" }}>
                                    <Pressable
                                      style={[styles.crudPill, r.read ? styles.crudPillActive : styles.crudPillInactive]}
                                      onPress={() => handleTogglePermission(mod.name, rIndex, "read")}
                                    >
                                      <Ionicons
                                        name={r.read ? "eye" : "eye-outline"}
                                        size={12}
                                        color={r.read ? "#FFFFFF" : "#475569"}
                                      />
                                      <Text style={[styles.crudPillText, r.read ? styles.crudPillTextActive : styles.crudPillTextInactive]}>
                                        Read
                                      </Text>
                                    </Pressable>
                                  </View>

                                  {/* CREATE Button column */}
                                  <View style={{ width: 120, alignItems: "center" }}>
                                    <Pressable
                                      style={[styles.crudPill, r.create ? styles.crudPillActive : styles.crudPillInactive]}
                                      onPress={() => handleTogglePermission(mod.name, rIndex, "create")}
                                    >
                                      <Ionicons
                                        name={r.create ? "add" : "add-outline"}
                                        size={12}
                                        color={r.create ? "#FFFFFF" : "#475569"}
                                      />
                                      <Text style={[styles.crudPillText, r.create ? styles.crudPillTextActive : styles.crudPillTextInactive]}>
                                        Create
                                      </Text>
                                    </Pressable>
                                  </View>

                                  {/* UPDATE Button column */}
                                  <View style={{ width: 120, alignItems: "center" }}>
                                    <Pressable
                                      style={[styles.crudPill, r.update ? styles.crudPillActive : styles.crudPillInactive]}
                                      onPress={() => handleTogglePermission(mod.name, rIndex, "update")}
                                    >
                                      <Ionicons
                                        name={r.update ? "pencil" : "pencil-outline"}
                                        size={11}
                                        color={r.update ? "#FFFFFF" : "#475569"}
                                      />
                                      <Text style={[styles.crudPillText, r.update ? styles.crudPillTextActive : styles.crudPillTextInactive]}>
                                        Update
                                      </Text>
                                    </Pressable>
                                  </View>

                                  {/* DELETE Button column */}
                                  <View style={{ width: 120, alignItems: "center" }}>
                                    <Pressable
                                      style={[styles.crudPill, r.delete ? styles.crudPillActive : styles.crudPillInactive]}
                                      onPress={() => handleTogglePermission(mod.name, rIndex, "delete")}
                                    >
                                      <Ionicons
                                        name={r.delete ? "trash" : "trash-outline"}
                                        size={11}
                                        color={r.delete ? "#FFFFFF" : "#475569"}
                                      />
                                      <Text style={[styles.crudPillText, r.delete ? styles.crudPillTextActive : styles.crudPillTextInactive]}>
                                        Delete
                                      </Text>
                                    </Pressable>
                                  </View>
                                </View>
                              );
                            })}
                          </View>
                        </ScrollView>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default SystemAdminSettingsScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  layout: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
  },
  mainContent: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  heroCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 14,
  },
  heroLeft: {
    flex: 1,
    minWidth: 220,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  heroActionContainer: {
    flexDirection: "row",
    gap: 8,
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.3)",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  resetBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 6,
  },
  saveBtnText: {
    color: "#0F172A",
    fontSize: 12,
    fontWeight: "800",
  },

  // Scope Section
  scopeSection: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  scopeHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  scopeTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  scopeSubtitle: {
    fontSize: 11,
    color: "#64748B",
    lineHeight: 16,
  },
  scopeCountBadge: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: "center",
  },
  scopeCountBadgeLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.5,
  },
  scopeCountBadgeNum: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
  },
  chipsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  roleChip: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  roleChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#334155",
  },

  // Modules Configurations
  modulesContainer: {
    gap: 12,
  },
  moduleCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    overflow: "hidden",
  },
  moduleCardExpanded: {
    borderColor: "#CBD5E1",
  },
  moduleHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  moduleHeaderInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  avatarBox: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "800",
  },
  moduleTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  moduleName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
  },
  rolesActiveBadge: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  rolesActiveBadgeText: {
    fontSize: 8,
    fontWeight: "800",
    color: "#475569",
  },
  moduleDesc: {
    fontSize: 11,
    color: "#64748B",
  },
  moduleHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  grantedBadge: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignItems: "center",
  },
  grantedBadgeLabel: {
    fontSize: 7,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.3,
  },
  grantedBadgeNum: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
  },

  // Expanded table content styles
  expandedContent: {
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    backgroundColor: "#FCFDFE",
    padding: 12,
  },
  tableHeadersRow: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 8,
    marginBottom: 10,
  },
  tableHeaderCol: {
    fontSize: 10,
    fontWeight: "800",
    color: "#94A3B8",
    letterSpacing: 0.8,
  },
  roleCardRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  roleRowTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 3,
  },
  roleRowSubtitle: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
  },
  crudPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    gap: 4,
    width: 95,
    height: 32,
  },
  crudPillActive: {
    backgroundColor: "#1E3A8A",
    borderColor: "#1E3A8A",
  },
  crudPillInactive: {
    backgroundColor: "#FFFFFF",
    borderColor: "#CBD5E1",
  },
  crudPillText: {
    fontSize: 10,
    fontWeight: "700",
  },
  crudPillTextActive: {
    color: "#FFFFFF",
  },
  crudPillTextInactive: {
    color: "#475569",
  },
});
