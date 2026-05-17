import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  Pressable,
  useWindowDimensions,
  Alert,
  Switch,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { GradientHero } from "../components/GradientHero";

export function HROfficerPayrollScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "HR Officer", email: "", role: "hr" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  // 1. Pay Frequency States
  const [frequency, setFrequency] = useState<"Weekly" | "Twice a Month" | "Monthly">("Twice a Month");

  // 2. Pay Schedule Validation States
  const [hireDate, setHireDate] = useState("2026-05-18");
  const [payoutDate, setPayoutDate] = useState("2026-05-30");

  // 3. Salary Computation States
  const [monthlyBase, setMonthlyBase] = useState("50000");
  const [daysWorked, setDaysWorked] = useState("8");
  const [isNewHire, setIsNewHire] = useState(true);

  // 4. Annualization States
  const [selectedEmp, setSelectedEmp] = useState("Alice Vance");
  const [increasePercent, setIncreasePercent] = useState("6.5");

  // 5. Generation States
  const [isGenerated, setIsGenerated] = useState(false);
  const [genPeriod, setGenPeriod] = useState("May 16 - May 31, 2026");

  // Frequency Info Details
  const freqDetails = useMemo(() => {
    switch (frequency) {
      case "Weekly":
        return {
          cutoff: "Every Friday",
          payday: "Every following Tuesday",
          limitDay: 5, // Friday
        };
      case "Twice a Month":
        return {
          cutoff: "15th and 30th of the month",
          payday: "20th and 5th of the month",
          limitDay: 25,
        };
      case "Monthly":
        return {
          cutoff: "25th of the month",
          payday: "30th of the month",
          limitDay: 25,
        };
    }
  }, [frequency]);

  // Validation Logic
  const validationResult = useMemo(() => {
    const hire = new Date(hireDate);
    const pay = new Date(payoutDate);

    if (isNaN(hire.getTime()) || isNaN(pay.getTime())) {
      return { status: "invalid", message: "Please input valid dates (YYYY-MM-DD)." };
    }

    if (pay < hire) {
      return {
        status: "error",
        message: `❌ Error: Target payout date (${payoutDate}) is prior to the employee's official hire date (${hireDate}). No payout is possible.`,
      };
    }

    // Cutoff validation for Semi-Monthly (cutoff on 25th for May 30 payout)
    if (frequency === "Twice a Month") {
      const cutoffDate = new Date(pay.getFullYear(), pay.getMonth(), 25);
      if (hire > cutoffDate) {
        return {
          status: "warning",
          message: `⚠️ Warning: Employee was hired on ${hireDate}, which is after the period cutoff date (${cutoffDate.toISOString().split("T")[0]}). Ineligible for payout in this period. Payout will accumulate for the next cycle.`,
        };
      }
    } else if (frequency === "Monthly") {
      const cutoffDate = new Date(pay.getFullYear(), pay.getMonth(), 25);
      if (hire > cutoffDate) {
        return {
          status: "warning",
          message: `⚠️ Warning: Employee was hired on ${hireDate}, which is after the monthly cutoff date (${cutoffDate.toISOString().split("T")[0]}). Ineligible for payout in this period.`,
        };
      }
    }

    return {
      status: "success",
      message: `✅ Eligible for payout: Employee was hired on ${hireDate}, which is within the active cutoff cycle. Next Available Pay Date: ${payoutDate}.`,
    };
  }, [hireDate, payoutDate, frequency]);

  // Salary calculations ÷ 260 working days basis
  const calculations = useMemo(() => {
    const base = parseFloat(monthlyBase) || 0;
    const days = parseFloat(daysWorked) || 0;

    // Daily Rate Basis = (Monthly Salary * 12) ÷ 260 working days basis
    const annualBase = base * 12;
    const dailyRate = annualBase / 260;

    // Prorated Salary = Daily Rate * Days Worked (if mid-period), else half of Monthly (for semi-monthly)
    let grossSalary = 0;
    if (isNewHire) {
      grossSalary = dailyRate * days;
    } else {
      grossSalary = frequency === "Twice a Month" ? base / 2 : frequency === "Weekly" ? base / 4.33 : base;
    }

    // Deductions
    const tax = grossSalary * 0.12; // 12%
    const sss = grossSalary * 0.04; // 4%
    const philhealth = grossSalary * 0.02; // 2%
    const hdmf = grossSalary * 0.02; // 2%
    const totalDeductions = tax + sss + philhealth + hdmf;
    const netSalary = grossSalary - totalDeductions;

    return {
      dailyRate: dailyRate.toFixed(2),
      gross: grossSalary.toFixed(2),
      tax: tax.toFixed(2),
      sss: sss.toFixed(2),
      philhealth: philhealth.toFixed(2),
      hdmf: hdmf.toFixed(2),
      totalDeductions: totalDeductions.toFixed(2),
      net: netSalary.toFixed(2),
    };
  }, [monthlyBase, daysWorked, isNewHire, frequency]);

  // Annualization calculation
  const annualization = useMemo(() => {
    const base = parseFloat(monthlyBase) || 0;
    const pct = parseFloat(increasePercent) || 0;

    const currentAnnual = base * 12;
    const increaseAmt = currentAnnual * (pct / 100);
    const adjustedAnnual = currentAnnual + increaseAmt;
    const newMonthly = adjustedAnnual / 12;

    return {
      currentAnnual: currentAnnual.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      adjustedAnnual: adjustedAnnual.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      increaseAmt: increaseAmt.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      newMonthly: newMonthly.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    };
  }, [monthlyBase, increasePercent]);

  const handleGeneratePayslips = () => {
    setIsGenerated(true);
    Alert.alert(
      "Payslips Generated",
      `Successfully calculated and generated payroll records for period: ${genPeriod}. All eligible employee payslips are now ready for preview and download.`,
      [{ text: "Great!" }],
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar role="hr" userName={session.name} email={session.email} activeScreen="Payroll" navigation={navigation} />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu role="hr" userName={session.name} email={session.email} activeScreen="Payroll" navigation={navigation} />
          )}

          <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Hero Banner */}
            <GradientHero style={styles.heroCard}>
              <Text style={styles.eyebrow}>HR Officer Portal</Text>
              <Text style={styles.title}>Compensation & Benefits</Text>
              <Text style={styles.subtitle}>
                Configure pay frequency, validate schedule compliance, run prorated salary computations, adjust annual salaries, and release downloadable payslips.
              </Text>
            </GradientHero>

            {/* 1. Payroll Frequency Config */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>🗓️ Payroll Frequency Settings</Text>
              <Text style={styles.cardDescription}>Select the active payout schedule frequency.</Text>
              
              <View style={styles.btnRow}>
                {["Weekly", "Twice a Month", "Monthly"].map((freq) => {
                  const isSelected = frequency === freq;
                  return (
                    <Pressable
                      key={freq}
                      style={[styles.freqBtn, isSelected && styles.freqBtnActive]}
                      onPress={() => setFrequency(freq as any)}
                    >
                      <Text style={[styles.freqBtnText, isSelected && styles.freqBtnTextActive]}>{freq}</Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.summaryBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Cut-off Rule:</Text>
                  <Text style={styles.summaryValue}>{freqDetails.cutoff}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Pay Date Rule:</Text>
                  <Text style={styles.summaryValue}>{freqDetails.payday}</Text>
                </View>
              </View>
            </View>

            {/* 2. Pay Schedule Rules & Warnings */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>📅 Pay Schedule Validation</Text>
              <Text style={styles.cardDescription}>Verify employee eligibility against active period cutoffs.</Text>

              <View style={styles.formGrid}>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Employee Hire Date</Text>
                  <TextInput value={hireDate} onChangeText={setHireDate} style={styles.input} placeholder="YYYY-MM-DD" placeholderTextColor="#94A3B8" />
                </View>
                <View style={styles.formCol}>
                  <Text style={styles.label}>Target Pay Date</Text>
                  <TextInput value={payoutDate} onChangeText={setPayoutDate} style={styles.input} placeholder="YYYY-MM-DD" placeholderTextColor="#94A3B8" />
                </View>
              </View>

              {/* Warnings / Success Feedback */}
              <View style={[
                styles.validationAlert,
                validationResult.status === "error" && styles.validationError,
                validationResult.status === "warning" && styles.validationWarning,
                validationResult.status === "success" && styles.validationSuccess
              ]}>
                <Text style={[
                  styles.validationText,
                  validationResult.status === "error" && { color: "#B91C1C" },
                  validationResult.status === "warning" && { color: "#D97706" },
                  validationResult.status === "success" && { color: "#16A34A" }
                ]}>
                  {validationResult.message}
                </Text>
              </View>
            </View>

            {/* 3. Salary Computation ÷260 working days basis */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>🧮 Salary Computation & Preview</Text>
              <Text style={styles.cardDescription}>Interactive proration calculator using a 260 working days annual basis.</Text>

              <Text style={styles.label}>Monthly Base Salary (PHP)</Text>
              <TextInput value={monthlyBase} keyboardType="numeric" onChangeText={setMonthlyBase} style={styles.input} />

              <View style={styles.toggleRow}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#374151" }}>Prorated Payout (New Hire mid-period)</Text>
                <Switch value={isNewHire} onValueChange={setIsNewHire} trackColor={{ false: "#CBD5E1", true: "#BFDBFE" }} thumbColor={isNewHire ? "#2563EB" : "#94A3B8"} />
              </View>

              {isNewHire && (
                <View style={{ marginBottom: 12 }}>
                  <Text style={styles.label}>Actual Days Worked in Cut-off Period</Text>
                  <TextInput value={daysWorked} keyboardType="numeric" onChangeText={setDaysWorked} style={styles.input} />
                </View>
              )}

              {/* Earnings Breakdown */}
              <Text style={{ fontSize: 13, fontWeight: "850", textTransform: "uppercase", color: "#1E3A8A", letterSpacing: 0.8, marginTop: 6, marginBottom: 8 }}>
                Auto-calculated Earnings Preview
              </Text>
              
              <View style={styles.computationSheet}>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Daily Rate (260 Days Basis):</Text>
                  <Text style={styles.sheetValue}>PHP {calculations.dailyRate}</Text>
                </View>
                <View style={[styles.sheetRow, { borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingBottom: 8 }]}>
                  <Text style={styles.sheetLabel}>Prorated Gross Salary:</Text>
                  <Text style={[styles.sheetValue, { fontWeight: "800", color: "#0F172A" }]}>PHP {calculations.gross}</Text>
                </View>

                <Text style={{ fontSize: 11, fontWeight: "800", color: "#64748B", marginTop: 8, marginBottom: 4, textTransform: "uppercase" }}>Standard Deductions</Text>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>Income Tax (12%):</Text>
                  <Text style={styles.sheetValue}>PHP {calculations.tax}</Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>SSS contribution (4%):</Text>
                  <Text style={styles.sheetValue}>PHP {calculations.sss}</Text>
                </View>
                <View style={styles.sheetRow}>
                  <Text style={styles.sheetLabel}>PhilHealth (2%):</Text>
                  <Text style={styles.sheetValue}>PHP {calculations.philhealth}</Text>
                </View>
                <View style={[styles.sheetRow, { borderBottomWidth: 1, borderBottomColor: "#E2E8F0", paddingBottom: 8 }]}>
                  <Text style={styles.sheetLabel}>HDMF / Pag-IBIG (2%):</Text>
                  <Text style={styles.sheetValue}>PHP {calculations.hdmf}</Text>
                </View>

                <View style={[styles.sheetRow, { marginTop: 10 }]}>
                  <Text style={[styles.sheetLabel, { fontSize: 14, fontWeight: "800", color: "#1E3A8A" }]}>Net Payout:</Text>
                  <Text style={{ fontSize: 16, fontWeight: "850", color: "#16A34A" }}>PHP {calculations.net}</Text>
                </View>
              </View>
            </View>

            {/* 4. Annualization / Annual Increase */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>📈 Annualization Increase Module</Text>
              <Text style={styles.cardDescription}>Configure next year's employee salary increases.</Text>

              <Text style={styles.label}>Select Employee</Text>
              <TextInput value={selectedEmp} onChangeText={setSelectedEmp} style={styles.input} />

              <Text style={styles.label}>Annual Salary Increase (%)</Text>
              <TextInput value={increasePercent} keyboardType="numeric" onChangeText={setIncreasePercent} style={styles.input} />

              <View style={styles.annualizationBox}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Current Annual Base:</Text>
                  <Text style={styles.summaryValue}>PHP {annualization.currentAnnual}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Adjusted Annualized Salary:</Text>
                  <Text style={[styles.summaryValue, { color: "#1E3A8A", fontWeight: "800" }]}>PHP {annualization.adjustedAnnual}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Annual Increase Amount:</Text>
                  <Text style={[styles.summaryValue, { color: "#16A34A" }]}>+ PHP {annualization.increaseAmt}</Text>
                </View>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>New Monthly Base:</Text>
                  <Text style={styles.summaryValue}>PHP {annualization.newMonthly}</Text>
                </View>
              </View>
            </View>

            {/* 5. Period Payslip Generation */}
            <View style={styles.card}>
              <Text style={styles.cardHeader}>🧾 Release Employee Payslips</Text>
              <Text style={styles.cardDescription}>Publish payslips to staff portal after review.</Text>

              <Text style={styles.label}>Active Payroll Cycle Period</Text>
              <TextInput value={genPeriod} onChangeText={setGenPeriod} style={styles.input} />

              <Pressable
                style={[styles.primaryBtn, isGenerated && { backgroundColor: "#16A34A" }]}
                onPress={handleGeneratePayslips}
              >
                <Ionicons name={isGenerated ? "checkmark-circle-outline" : "paper-plane-outline"} size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                <Text style={styles.primaryBtnText}>{isGenerated ? "Payslips Released" : "Generate & Release Payslips"}</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F1F5F9" },
  layout: { flex: 1, flexDirection: "row", backgroundColor: "#F1F5F9" },
  mainContent: { flex: 1, backgroundColor: "#F1F5F9" },
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  content: { padding: 16, paddingBottom: 28 },
  heroCard: {
    backgroundColor: "#1E3A8A",
    borderRadius: 20, padding: 20, marginBottom: 16,
  },
  eyebrow: { fontSize: 12, fontWeight: "800", color: "#60A5FA", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 6 },
  title: { fontSize: 24, fontWeight: "800", color: "#FFFFFF", marginBottom: 8 },
  subtitle: { fontSize: 13, lineHeight: 20, color: "#E0F2FE" },
  card: {
    backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 20, padding: 18, marginBottom: 16,
  },
  cardHeader: { fontSize: 16, fontWeight: "800", color: "#0F172A", marginBottom: 4 },
  cardDescription: { fontSize: 12, color: "#64748B", marginBottom: 14 },
  btnRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  freqBtn: {
    flex: 1, height: 42, borderRadius: 10, backgroundColor: "#F1F5F9",
    alignItems: "center", justify: "center", borderWidth: 1, borderColor: "#E2E8F0",
    justifyContent: "center",
  },
  freqBtnActive: { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
  freqBtnText: { color: "#475569", fontSize: 13, fontWeight: "700" },
  freqBtnTextActive: { color: "#1D4ED8" },
  summaryBox: {
    backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 12, padding: 12, gap: 8,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between" },
  summaryLabel: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  summaryValue: { fontSize: 12, fontWeight: "700", color: "#334155" },
  formGrid: { flexDirection: "row", gap: 10, marginBottom: 10 },
  formCol: { flex: 1 },
  label: { fontSize: 11, fontWeight: "800", color: "#475569", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 6, marginTop: 4 },
  input: {
    height: 44, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 12,
    paddingHorizontal: 12, fontSize: 14, color: "#0F172A", backgroundColor: "#F8FAFC",
    marginBottom: 8,
  },
  validationAlert: {
    borderRadius: 12, padding: 12, borderWidth: 1, marginTop: 6,
  },
  validationError: { backgroundColor: "#FEF2F2", borderColor: "#FCA5A5" },
  validationWarning: { backgroundColor: "#FFFBEB", borderColor: "#FDE68A" },
  validationSuccess: { backgroundColor: "#F0FDF4", borderColor: "#BBF7D0" },
  validationText: { fontSize: 12, lineHeight: 18, fontWeight: "700" },
  toggleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginVertical: 10 },
  computationSheet: {
    backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0",
    borderRadius: 14, padding: 14,
  },
  sheetRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  sheetLabel: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  sheetValue: { fontSize: 12, fontWeight: "700", color: "#334155" },
  annualizationBox: {
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    borderRadius: 14, padding: 12, gap: 8, marginTop: 6,
  },
  primaryBtn: {
    backgroundColor: "#2563EB", borderRadius: 12, height: 46,
    flexDirection: "row", alignItems: "center", justifyContent: "center", marginTop: 12,
  },
  primaryBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});
