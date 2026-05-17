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

// Initial Tenants Data
const INITIAL_TENANTS = [
  {
    id: "1",
    name: "Blue's Clues Inc.",
    plan: "ENTERPRISE",
    amount: "$4,999",
    status: "ACTIVE",
    nextRenewal: "Apr 15, 2026",
    seatsUsed: 342,
    seatsMax: 500,
    mrr: "$4,999",
    initial: "B",
    avatarBg: "#E0F2FE",
    avatarText: "#0369A1",
  },
  {
    id: "2",
    name: "Acme Corporation",
    plan: "PROFESSIONAL",
    amount: "$499",
    status: "ACTIVE",
    nextRenewal: "Apr 20, 2026",
    seatsUsed: 125,
    seatsMax: 200,
    mrr: "$499",
    initial: "A",
    avatarBg: "#EDE9FE",
    avatarText: "#6D28D9",
  },
  {
    id: "3",
    name: "Global Services Ltd.",
    plan: "ENTERPRISE",
    amount: "$4,999",
    status: "ACTIVE",
    nextRenewal: "Mar 28, 2026",
    seatsUsed: 890,
    seatsMax: 1000,
    mrr: "$4,999",
    initial: "G",
    avatarBg: "#FEF3C7",
    avatarText: "#B45309",
  },
  {
    id: "4",
    name: "Small Biz Co.",
    plan: "STARTER",
    amount: "$99",
    status: "EXPIRED",
    nextRenewal: "Feb 10, 2026",
    seatsUsed: 12,
    seatsMax: 25,
    mrr: "$0",
    initial: "S",
    avatarBg: "#F1F5F9",
    avatarText: "#475569",
  },
  {
    id: "5",
    name: "Innovation Labs",
    plan: "PROFESSIONAL",
    amount: "$499",
    status: "TRIAL",
    nextRenewal: "Mar 22, 2026",
    seatsUsed: 8,
    seatsMax: 200,
    mrr: "$0",
    initial: "I",
    avatarBg: "#E0F2FE",
    avatarText: "#0369A1",
  },
];

// Pricing plan definition structures
const PRICING_PLANS = [
  {
    name: "Starter",
    price: "$99",
    priceSub: "/mo",
    seatsText: "Up to 25 seats",
    features: ["Core HR", "Employee Directory", "Basic Reporting"],
    theme: {
      border: "#E2E8F0",
      accent: "#64748B",
      bg: "#FFFFFF",
      btnBg: "#1E3A8A",
    },
  },
  {
    name: "Professional",
    price: "$499",
    priceSub: "/mo",
    seatsText: "Up to 200 seats",
    features: [
      "Everything in Starter",
      "Recruitment Module",
      "Performance Management",
      "API Access",
    ],
    theme: {
      border: "#6D28D9",
      accent: "#7C3AED",
      bg: "#FAF5FF",
      btnBg: "#1E3A8A",
    },
  },
  {
    name: "Enterprise",
    price: "$4,999",
    priceSub: "/mo",
    seatsText: "Up to 1000 seats",
    features: [
      "Everything in Professional",
      "Custom Integrations",
      "Dedicated Support",
      "SLA Guarantee",
      "Audit Logs",
    ],
    theme: {
      border: "#B45309",
      accent: "#D97706",
      bg: "#FFFBEB",
      btnBg: "#1E3A8A",
    },
  },
];

export function SystemAdminBillingScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Admin", email: "", role: "system_admin" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  // React State for interactive bindings
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [expandedTenantId, setExpandedTenantId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const [switchingState, setSwitchingState] = useState<string | null>(null);

  // Compute MRR dynamically based on sum of active values
  const totalMRRVal = tenants.reduce((sum, t) => {
    const val = parseInt(t.mrr.replace(/[^0-9]/g, ""), 10) || 0;
    return sum + val;
  }, 0);
  const formattedMRR = `$${totalMRRVal.toLocaleString()}`;

  const activeCount = tenants.filter((t) => t.status === "ACTIVE").length;
  const trialCount = tenants.filter((t) => t.status === "TRIAL").length;
  const expiringCount = tenants.filter((t) => t.status === "ACTIVE" && t.nextRenewal.includes("Mar")).length;

  // Manage button dropdown panel expander toggle
  const toggleManage = (tenantId: string) => {
    if (expandedTenantId === tenantId) {
      setExpandedTenantId(null);
    } else {
      setExpandedTenantId(tenantId);
    }
  };

  // Switch Plan logic updates the tenant in the state immediately
  const handleSwitchTenantPlan = (tenantId: string, planName: string) => {
    const planNameUpper = planName.toUpperCase();
    const actionKey = `${tenantId}-${planName}`;
    setSwitchingState(actionKey);

    setTimeout(() => {
      setTenants((prevTenants) =>
        prevTenants.map((t) => {
          if (t.id !== tenantId) return t;

          let amount = "$99";
          let mrr = "$99";
          let seatsMax = 25;

          if (planNameUpper === "PROFESSIONAL") {
            amount = "$499";
            mrr = "$499";
            seatsMax = 200;
          } else if (planNameUpper === "ENTERPRISE") {
            amount = "$4,999";
            mrr = "$4,999";
            seatsMax = t.name.includes("Global") ? 1000 : 500;
          }

          // If the tenant status is TRIAL or EXPIRED, switching updates status to ACTIVE and MRR takes effect
          const status = "ACTIVE";

          return {
            ...t,
            plan: planNameUpper,
            amount,
            mrr,
            seatsMax,
            status,
          };
        })
      );
      setSwitchingState(null);
      Alert.alert(
        "Subscription Upgraded",
        `Tenant subscription plan was successfully upgraded to ${planNameUpper}.`
      );
    }, 1000);
  };

  const handleExport = () => {
    setExporting(true);
    setTimeout(() => {
      setExporting(false);
      Alert.alert(
        "Export Successful",
        "Tenant subscription list spreadsheet has been downloaded successfully."
      );
    }, 1200);
  };

  // Badge layouts
  const getPlanBadgeStyle = (plan: string) => {
    switch (plan) {
      case "ENTERPRISE":
        return { bg: "#FEF3C7", text: "#D97706" };
      case "PROFESSIONAL":
        return { bg: "#F3E8FF", text: "#7C3AED" };
      default:
        return { bg: "#F1F5F9", text: "#475569" };
    }
  };

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case "ACTIVE":
        return { bg: "#DCFCE7", text: "#15803D" };
      case "EXPIRED":
        return { bg: "#FEE2E2", text: "#B91C1C" };
      case "TRIAL":
        return { bg: "#DBEAFE", text: "#1D4ED8" };
      default:
        return { bg: "#F1F5F9", text: "#475569" };
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar
            role="system_admin"
            userName={session.name}
            email={session.email}
            activeScreen="Subscription"
            navigation={navigation}
          />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu
              role="system_admin"
              userName={session.name}
              email={session.email}
              activeScreen="Subscription"
              navigation={navigation}
            />
          )}

          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {/* Header Hero Banner */}
            <GradientHero style={styles.heroCard}>
              <View style={styles.heroRow}>
                <View style={styles.heroLeft}>
                  <Text style={[styles.eyebrow, { color: "rgba(255,255,255,0.7)" }]}>
                    SYSTEM ADMINISTRATION
                  </Text>
                  <Text style={[styles.title, { color: "#FFFFFF" }]}>
                    Subscriptions & Billing
                  </Text>
                  <Text style={[styles.subtitle, { color: "rgba(255,255,255,0.8)" }]}>
                    Manage tenant subscriptions, monitor billing metrics, and configure plan tiers.
                  </Text>
                </View>

                {/* Right Mini MRR Panel */}
                <View style={styles.heroStatBox}>
                  <Text style={styles.heroStatLabel}>MONTHLY MRR</Text>
                  <Text style={styles.heroStatValue}>{formattedMRR}</Text>
                </View>
              </View>
            </GradientHero>

            {/* Metrics Grid Cards */}
            <View style={styles.metricsGrid}>
              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: "#E6F4EA" }]}>
                  <Ionicons name="cash-outline" size={16} color="#137333" />
                </View>
                <Text style={styles.metricLabel}>TOTAL MRR</Text>
                <Text style={styles.metricValue}>{formattedMRR}</Text>
                <Text style={styles.metricHelper}>Monthly recurring</Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: "#E8F0FE" }]}>
                  <Ionicons name="trending-up-outline" size={16} color="#1A73E8" />
                </View>
                <Text style={styles.metricLabel}>ACTIVE</Text>
                <Text style={styles.metricValue}>{activeCount}</Text>
                <Text style={styles.metricHelper}>Active subscriptions</Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: "#F3E8FF" }]}>
                  <Ionicons name="time-outline" size={16} color="#7C3AED" />
                </View>
                <Text style={styles.metricLabel}>TRIALS</Text>
                <Text style={styles.metricValue}>{trialCount}</Text>
                <Text style={styles.metricHelper}>Trial accounts</Text>
              </View>

              <View style={styles.metricCard}>
                <View style={[styles.metricIconWrap, { backgroundColor: "#FEF3C7" }]}>
                  <Ionicons name="alert-circle-outline" size={16} color="#D97706" />
                </View>
                <Text style={styles.metricLabel}>EXPIRING SOON</Text>
                <Text style={styles.metricValue}>{expiringCount}</Text>
                <Text style={styles.metricHelper}>Renewals within 7d</Text>
              </View>
            </View>

            {/* Section 1 Title: Subscription Management */}
            <View style={styles.sectionHeaderCard}>
              <View style={styles.sectionTitleBlock}>
                <Text style={styles.sectionTitle}>Subscription Management</Text>
                <Text style={styles.sectionSubtitle}>
                  Overview of all active and trial subscriptions
                </Text>
              </View>

              <Pressable
                style={({ pressed }) => [
                  styles.exportBtn,
                  pressed && { opacity: 0.75 },
                ]}
                onPress={handleExport}
                disabled={exporting}
              >
                {exporting ? (
                  <ActivityIndicator size="small" color="#1E293B" />
                ) : (
                  <>
                    <Feather name="download" size={15} color="#0F172A" />
                    <Text style={styles.exportBtnText}>Export</Text>
                  </>
                )}
              </Pressable>
            </View>

            {/* Tenants lists optimized for mobile */}
            <View style={styles.tenantsListContainer}>
              {tenants.map((tenant) => {
                const planStyles = getPlanBadgeStyle(tenant.plan);
                const statusStyles = getStatusBadgeStyle(tenant.status);
                const seatsPercent = tenant.seatsUsed / tenant.seatsMax;
                const isExpanded = expandedTenantId === tenant.id;

                return (
                  <View key={tenant.id} style={styles.tenantCard}>
                    {/* Top Row Header details */}
                    <View style={styles.tenantTopRow}>
                      <View style={styles.tenantInfoWrap}>
                        <View style={[styles.avatarBox, { backgroundColor: tenant.avatarBg }]}>
                          <Text style={[styles.avatarText, { color: tenant.avatarText }]}>
                            {tenant.initial}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.tenantName}>{tenant.name}</Text>
                          <View style={styles.badgesWrap}>
                            <View style={[styles.planBadge, { backgroundColor: planStyles.bg }]}>
                              <Text style={[styles.planBadgeText, { color: planStyles.text }]}>
                                {tenant.plan}
                              </Text>
                            </View>

                            <View style={[styles.statusBadge, { backgroundColor: statusStyles.bg }]}>
                              <Text style={[styles.statusBadgeText, { color: statusStyles.text }]}>
                                {tenant.status}
                              </Text>
                            </View>
                          </View>
                        </View>
                      </View>

                      {/* Manage Dropdown expander switch */}
                      <Pressable
                        style={[
                          styles.manageBtn,
                          isExpanded && { backgroundColor: "#EEF2F7", borderColor: "#CBD5E1" },
                        ]}
                        onPress={() => toggleManage(tenant.id)}
                      >
                        <Text style={styles.manageBtnText}>Manage</Text>
                        <Feather
                          name={isExpanded ? "chevron-up" : "chevron-down"}
                          size={13}
                          color="#475569"
                        />
                      </Pressable>
                    </View>

                    <View style={styles.detailsDivider} />

                    <View style={styles.tenantGridDetails}>
                      <View style={styles.gridItem}>
                        <Text style={styles.gridLabel}>AMOUNT</Text>
                        <Text style={styles.gridValue}>{tenant.amount}</Text>
                      </View>
                      <View style={styles.gridItem}>
                        <Text style={styles.gridLabel}>MRR</Text>
                        <Text style={styles.gridValue}>{tenant.mrr}</Text>
                      </View>
                      <View style={styles.gridItem}>
                        <Text style={styles.gridLabel}>NEXT RENEWAL</Text>
                        <Text
                          style={[
                            styles.gridValue,
                            tenant.status === "EXPIRED" && { color: "#B91C1C", fontWeight: "800" },
                          ]}
                        >
                          {tenant.nextRenewal}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.progressBlock}>
                      <View style={styles.progressHeaderRow}>
                        <Text style={styles.progressTitle}>SEATS ALLOCATION</Text>
                        <Text style={styles.progressText}>
                          {tenant.seatsUsed} <Text style={{ color: "#94A3B8" }}>/ {tenant.seatsMax}</Text>
                        </Text>
                      </View>
                      <View style={styles.progressBarBg}>
                        <View
                          style={[
                            styles.progressBarFill,
                            {
                              width: `${Math.min(seatsPercent * 100, 100)}%`,
                              backgroundColor: seatsPercent > 0.85 ? "#D97706" : "#2563EB",
                            },
                          ]}
                        />
                      </View>
                    </View>

                    {/* EXPANDABLE INLINE SUB-PANEL: Switch Plan details matching the web mockup */}
                    {isExpanded && (
                      <View style={styles.expandedContainer}>
                        <Text style={styles.expandedSubTitle}>
                          SWITCH PLAN — {tenant.name.toUpperCase()}
                        </Text>

                        <ScrollView
                          horizontal
                          showsHorizontalScrollIndicator={false}
                          contentContainerStyle={styles.expandPricingScroller}
                        >
                          {PRICING_PLANS.map((plan) => {
                            const isCurrentPlan = tenant.plan.toUpperCase() === plan.name.toUpperCase();
                            const actionKey = `${tenant.id}-${plan.name}`;
                            const isSwitching = switchingState === actionKey;

                            return (
                              <View
                                key={plan.name}
                                style={[
                                  styles.expandPricingCard,
                                  isCurrentPlan && {
                                    borderColor: "#1E3A8A",
                                    backgroundColor: "#F8FAFC",
                                  },
                                ]}
                              >
                                {isCurrentPlan && (
                                  <View style={styles.currentPlanBadge}>
                                    <Text style={styles.currentPlanBadgeText}>CURRENT</Text>
                                  </View>
                                )}

                                <Text style={styles.expandPricingName}>{plan.name}</Text>
                                <View style={styles.expandPriceRow}>
                                  <Text style={styles.expandPriceValue}>{plan.price}</Text>
                                  <Text style={styles.expandPriceSub}>{plan.priceSub}</Text>
                                </View>
                                <Text style={styles.expandPriceSeats}>{plan.seatsText}</Text>

                                <View style={styles.expandCardDivider} />

                                <View style={styles.expandFeaturesWrap}>
                                  {plan.features.map((feat) => (
                                    <View key={feat} style={styles.featRow}>
                                      <Feather name="check" size={12} color="#2563EB" />
                                      <Text style={styles.featText}>{feat}</Text>
                                    </View>
                                  ))}
                                </View>

                                {/* Switch / Current Plan Button */}
                                {isCurrentPlan ? (
                                  <View style={styles.currentBtnDisabled}>
                                    <Text style={styles.currentBtnText}>Current Plan</Text>
                                  </View>
                                ) : (
                                  <Pressable
                                    style={({ pressed }) => [
                                      styles.expandSwitchBtn,
                                      pressed && { opacity: 0.8 },
                                    ]}
                                    onPress={() => handleSwitchTenantPlan(tenant.id, plan.name)}
                                    disabled={isSwitching}
                                  >
                                    {isSwitching ? (
                                      <ActivityIndicator size="small" color="#FFFFFF" />
                                    ) : (
                                      <Text style={styles.expandSwitchBtnText}>
                                        Switch to {plan.name}
                                      </Text>
                                    )}
                                  </Pressable>
                                )}
                              </View>
                            );
                          })}
                        </ScrollView>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>

            {/* Section 2: Subscription Plans & Pricing global view */}
            <View style={styles.sectionHeaderCard}>
              <View style={styles.sectionTitleBlock}>
                <Text style={styles.sectionTitle}>Subscription Plans & Pricing</Text>
                <Text style={styles.sectionSubtitle}>
                  Manage plan tiers and adjust access levels
                </Text>
              </View>

              <Pressable
                style={({ pressed }) => [styles.configureBtn, pressed && { opacity: 0.75 }]}
                onPress={() =>
                  Alert.alert(
                    "Configure Plans",
                    "License tier customization modules are available in advanced settings."
                  )
                }
              >
                <Feather name="sliders" size={14} color="#1E3A8A" />
                <Text style={styles.configureBtnText}>Configure</Text>
              </Pressable>
            </View>

            {/* Global Pricing Cards Swiper */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.pricingScroller}
            >
              {PRICING_PLANS.map((plan) => (
                <View
                  key={plan.name}
                  style={[styles.pricingCard, { borderColor: plan.theme.border }]}
                >
                  <Text style={styles.pricingCardName}>{plan.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={styles.priceValue}>{plan.price}</Text>
                    <Text style={styles.priceSub}>{plan.priceSub}</Text>
                  </View>
                  <Text style={styles.seatsLimitHelper}>{plan.seatsText}</Text>

                  <View style={styles.pricingCardDivider} />

                  <View style={styles.featuresListWrap}>
                    {plan.features.map((feature) => (
                      <View key={feature} style={styles.featureItemRow}>
                        <Feather name="check" size={14} color="#10B981" />
                        <Text style={styles.featureItemText}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </ScrollView>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

export default SystemAdminBillingScreen;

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
    gap: 12,
  },
  heroLeft: {
    flex: 1,
    minWidth: 200,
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
  heroStatBox: {
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.25)",
  },
  heroStatLabel: {
    color: "rgba(255,255,255,0.75)",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  heroStatValue: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
  },

  // Metrics grid
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 20,
  },
  metricCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 12,
    flex: 1,
    minWidth: "46%",
  },
  metricIconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  metricLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "800",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  metricHelper: {
    fontSize: 10,
    color: "#94A3B8",
    fontWeight: "600",
  },

  // Section Header Card
  sectionHeaderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
    marginTop: 6,
  },
  sectionTitleBlock: {
    flex: 1,
    marginRight: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 12,
    color: "#64748B",
  },
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#A9A9A9",
    paddingHorizontal: 16,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 6,
  },
  exportBtnText: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "500",
  },
  configureBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  configureBtnText: {
    color: "#1E3A8A",
    fontSize: 12,
    fontWeight: "800",
  },

  // Tenants Cards
  tenantsListContainer: {
    gap: 12,
    marginBottom: 20,
  },
  tenantCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 18,
    padding: 14,
  },
  tenantTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  tenantInfoWrap: {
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
  tenantName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 4,
  },
  badgesWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  planBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  planBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  statusBadgeText: {
    fontSize: 9,
    fontWeight: "800",
  },
  manageBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  manageBtnText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "700",
  },
  detailsDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginVertical: 10,
  },
  tenantGridDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  gridItem: {
    flex: 1,
  },
  gridLabel: {
    fontSize: 9,
    color: "#94A3B8",
    fontWeight: "800",
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  gridValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  progressBlock: {
    marginTop: 4,
  },
  progressHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressTitle: {
    fontSize: 9,
    color: "#94A3B8",
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  progressText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
  },
  progressBarBg: {
    height: 6,
    backgroundColor: "#F1F5F9",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },

  // EXPANDABLE SWITCH PLAN CONTAINER
  expandedContainer: {
    marginTop: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 12,
  },
  expandedSubTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  expandPricingScroller: {
    gap: 10,
    paddingBottom: 4,
  },
  expandPricingCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    borderRadius: 16,
    padding: 12,
    width: 210,
    position: "relative",
  },
  currentPlanBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#1E3A8A",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  currentPlanBadgeText: {
    color: "#FFFFFF",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  expandPricingName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  expandPriceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 2,
  },
  expandPriceValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0F172A",
  },
  expandPriceSub: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
  },
  expandPriceSeats: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "700",
    marginBottom: 8,
  },
  expandCardDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  expandFeaturesWrap: {
    gap: 6,
    marginBottom: 12,
  },
  featRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  featText: {
    fontSize: 10,
    color: "#475569",
    fontWeight: "600",
  },
  expandSwitchBtn: {
    backgroundColor: "#1E3A8A",
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  expandSwitchBtnText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "800",
  },
  currentBtnDisabled: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    paddingVertical: 8,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },
  currentBtnText: {
    color: "#94A3B8",
    fontSize: 11,
    fontWeight: "800",
  },

  // Pricing Scroller Global
  pricingScroller: {
    paddingRight: 16,
    gap: 12,
    paddingBottom: 8,
  },
  pricingCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderRadius: 20,
    padding: 16,
    width: 250,
  },
  pricingCardName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 4,
  },
  priceValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0F172A",
  },
  priceSub: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "700",
  },
  seatsLimitHelper: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "700",
  },
  pricingCardDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 12,
  },
  featuresListWrap: {
    gap: 8,
    marginBottom: 16,
    flex: 1,
  },
  featureItemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  featureItemText: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },
});