import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  Pressable,
  useWindowDimensions,
  Modal,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Sidebar } from "../components/Sidebar";
import { MobileRoleMenu } from "../components/MobileRoleMenu";
import { GradientHero } from "../components/GradientHero";

type PayslipItem = {
  id: string;
  period: string;
  payDate: string;
  gross: string;
  deductions: string;
  net: string;
  daysWorked: string;
  dailyRate: string;
};

const PAYSLIP_MOCKS: PayslipItem[] = [
  {
    id: "1",
    period: "May 16 - May 31, 2026",
    payDate: "2026-05-30",
    gross: "25000.00",
    deductions: "5000.00",
    net: "20000.00",
    daysWorked: "11",
    dailyRate: "2307.69",
  },
  {
    id: "2",
    period: "May 1 - May 15, 2026",
    payDate: "2026-05-20",
    gross: "25000.00",
    deductions: "5000.00",
    net: "20000.00",
    daysWorked: "11",
    dailyRate: "2307.69",
  },
  {
    id: "3",
    period: "Apr 16 - Apr 30, 2026",
    payDate: "2026-04-30",
    gross: "23076.92", // Prorated new hire mid-period
    deductions: "4615.38",
    net: "18461.54",
    daysWorked: "10",
    dailyRate: "2307.69",
  },
];

export function EmployeePayrollScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const session = route.params?.session ?? { name: "Alice Vance", email: "alice.vance@company.com", role: "employee" };
  const { width } = useWindowDimensions();
  const isMobile = width < 900;

  const [selectedPayslip, setSelectedPayslip] = useState<PayslipItem | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const handleDownload = (payslip: PayslipItem) => {
    setDownloadingId(payslip.id);
    setTimeout(() => {
      setDownloadingId(null);
      Alert.alert(
        "Download Successful",
        `Payslip for period ${payslip.period} has been successfully saved to your downloads directory as PDF.`,
        [{ text: "OK" }],
      );
    }, 1500);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.layout}>
        {!isMobile && (
          <Sidebar role="employee" userName={session.name} email={session.email} activeScreen="Payroll" navigation={navigation} />
        )}

        <View style={styles.mainContent}>
          {isMobile && (
            <MobileRoleMenu role="employee" userName={session.name} email={session.email} activeScreen="Payroll" navigation={navigation} />
          )}

          <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
            {/* Hero Card */}
            <GradientHero style={styles.heroCard}>
              <Text style={styles.eyebrow}>Employee Portal</Text>
              <Text style={styles.title}>My Payslips</Text>
              <Text style={styles.subtitle}>
                Access, preview, and download your historical periodic payroll payslip statements.
              </Text>
            </GradientHero>

            {/* Payslips Listing */}
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Payroll Statements</Text>
              <Text style={styles.cardDescription}>Select any cycle to view details or download PDF copies.</Text>

              {PAYSLIP_MOCKS.map((item) => {
                const isDownloading = downloadingId === item.id;
                return (
                  <View key={item.id} style={styles.payslipItem}>
                    <View style={{ flex: 1, paddingRight: 8 }}>
                      <Text style={styles.periodText}>{item.period}</Text>
                      <Text style={styles.metaText}>Paid on: {item.payDate}</Text>
                      <Text style={styles.netText}>PHP {item.net}</Text>
                    </View>
                    
                    <View style={styles.actionColumn}>
                      <Pressable style={styles.previewBtn} onPress={() => setSelectedPayslip(item)}>
                        <Ionicons name="eye-outline" size={16} color="#1D4ED8" style={{ marginRight: 4 }} />
                        <Text style={styles.previewBtnText}>Preview</Text>
                      </Pressable>

                      <Pressable
                        style={[styles.downloadBtn, isDownloading && { backgroundColor: "#F1F5F9" }]}
                        onPress={() => handleDownload(item)}
                        disabled={isDownloading}
                      >
                        {isDownloading ? (
                          <ActivityIndicator size="small" color="#64748B" />
                        ) : (
                          <>
                            <Ionicons name="download-outline" size={16} color="#475569" style={{ marginRight: 4 }} />
                            <Text style={styles.downloadBtnText}>PDF</Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </View>
      </View>

      {/* High-Fidelity Payslip Preview Modal */}
      <Modal visible={selectedPayslip !== null} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.payslipModalCard}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalHeading}>Blue's Clues HRIS</Text>
                <Text style={styles.modalSubheading}>Official Periodic Payout Statement</Text>
              </View>
              <Pressable onPress={() => setSelectedPayslip(null)} style={{ padding: 6 }}>
                <Ionicons name="close" size={24} color="#475569" />
              </Pressable>
            </View>

            {selectedPayslip && (
              <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1, paddingVertical: 14 }}>
                {/* Invoice Header */}
                <View style={styles.invoiceHeader}>
                  <View style={styles.invoiceCol}>
                    <Text style={styles.invoiceLabel}>Employee Name</Text>
                    <Text style={styles.invoiceValue}>{session.name}</Text>
                    <Text style={styles.invoiceLabel}>Email</Text>
                    <Text style={styles.invoiceValue}>{session.email}</Text>
                  </View>
                  <View style={styles.invoiceCol}>
                    <Text style={styles.invoiceLabel}>Payout Period</Text>
                    <Text style={styles.invoiceValue}>{selectedPayslip.period}</Text>
                    <Text style={styles.invoiceLabel}>Payment Date</Text>
                    <Text style={styles.invoiceValue}>{selectedPayslip.payDate}</Text>
                  </View>
                </View>

                {/* Computation Rate Basis */}
                <View style={styles.sectionDivider} />
                <Text style={styles.invoiceSectionTitle}>Salary Computation Basis</Text>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Days Worked in Period:</Text>
                  <Text style={styles.metaVal}>{selectedPayslip.daysWorked} Days</Text>
                </View>
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Daily Rate (PHP 260 Basis):</Text>
                  <Text style={styles.metaVal}>PHP {selectedPayslip.dailyRate}</Text>
                </View>

                {/* Breakdown Grid */}
                <View style={styles.sectionDivider} />
                <View style={styles.gridRow}>
                  <View style={styles.gridCol}>
                    <Text style={styles.invoiceSectionTitle}>Earnings</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>Basic Payout:</Text>
                      <Text style={styles.metaVal}>PHP {selectedPayslip.gross}</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>Merit Allowance:</Text>
                      <Text style={styles.metaVal}>PHP 0.00</Text>
                    </View>
                    <View style={[styles.metaRow, { borderTopWidth: 1, borderTopColor: "#E2E8F0", paddingTop: 6, marginTop: 4 }]}>
                      <Text style={[styles.metaLabel, { fontWeight: "800", color: "#374151" }]}>Total Gross:</Text>
                      <Text style={[styles.metaVal, { fontWeight: "800", color: "#374151" }]}>PHP {selectedPayslip.gross}</Text>
                    </View>
                  </View>

                  <View style={styles.gridCol}>
                    <Text style={styles.invoiceSectionTitle}>Deductions</Text>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>Income Tax (12%):</Text>
                      <Text style={styles.metaVal}>PHP {(parseFloat(selectedPayslip.gross) * 0.12).toFixed(2)}</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>SSS Fund (4%):</Text>
                      <Text style={styles.metaVal}>PHP {(parseFloat(selectedPayslip.gross) * 0.04).toFixed(2)}</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>PhilHealth (2%):</Text>
                      <Text style={styles.metaVal}>PHP {(parseFloat(selectedPayslip.gross) * 0.02).toFixed(2)}</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Text style={styles.metaLabel}>HDMF (2%):</Text>
                      <Text style={styles.metaVal}>PHP {(parseFloat(selectedPayslip.gross) * 0.02).toFixed(2)}</Text>
                    </View>
                    <View style={[styles.metaRow, { borderTopWidth: 1, borderTopColor: "#E2E8F0", paddingTop: 6, marginTop: 4 }]}>
                      <Text style={[styles.metaLabel, { fontWeight: "800", color: "#374151" }]}>Total Deductions:</Text>
                      <Text style={[styles.metaVal, { fontWeight: "800", color: "#374151" }]}>PHP {selectedPayslip.deductions}</Text>
                    </View>
                  </View>
                </View>

                {/* Final Net Pay */}
                <View style={styles.sectionDivider} />
                <View style={styles.netSummaryCard}>
                  <Text style={{ fontSize: 13, fontWeight: "800", color: "#1E3A8A", uppercase: true, letterSpacing: 0.5 }}>Final Net Payout</Text>
                  <Text style={{ fontSize: 24, fontWeight: "850", color: "#16A34A", marginTop: 4 }}>PHP {selectedPayslip.net}</Text>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalFooter}>
              <Pressable style={styles.closeBtn} onPress={() => setSelectedPayslip(null)}>
                <Text style={styles.closeBtnText}>Close Preview</Text>
              </Pressable>
              {selectedPayslip && (
                <Pressable style={styles.modalDownloadBtn} onPress={() => { handleDownload(selectedPayslip); setSelectedPayslip(null); }}>
                  <Ionicons name="download-outline" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
                  <Text style={styles.modalDownloadText}>Download PDF</Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>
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
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginBottom: 4 },
  cardDescription: { fontSize: 12, color: "#64748B", marginBottom: 16 },
  payslipItem: {
    flexDirection: "row", alignItems: "center", justify: "space-between",
    borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 16, padding: 14,
    backgroundColor: "#FFFFFF", marginBottom: 12,
  },
  periodText: { fontSize: 14, fontWeight: "800", color: "#0F172A", marginBottom: 4 },
  metaText: { fontSize: 11, color: "#64748B", marginBottom: 6 },
  netText: { fontSize: 16, fontWeight: "850", color: "#16A34A" },
  actionColumn: { flexDirection: "row", gap: 8 },
  previewBtn: {
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row", alignItems: "center",
  },
  previewBtnText: { color: "#1D4ED8", fontSize: 12, fontWeight: "700" },
  downloadBtn: {
    backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#CBD5E1",
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, flexDirection: "row", alignItems: "center",
  },
  downloadBtnText: { color: "#475569", fontSize: 12, fontWeight: "700" },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    justifyContent: "flex-end",
  },
  payslipModalCard: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    height: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 14,
  },
  modalHeading: { fontSize: 18, fontWeight: "850", color: "#1E3A8A" },
  modalSubheading: { fontSize: 11, color: "#64748B", marginTop: 2 },
  invoiceHeader: { flexDirection: "row", justify: "space-between", marginTop: 6 },
  invoiceCol: { flex: 1 },
  invoiceLabel: { fontSize: 10, fontWeight: "800", color: "#94A3B8", textTransform: "uppercase", marginTop: 8 },
  invoiceValue: { fontSize: 13, fontWeight: "700", color: "#334155", marginTop: 2 },
  sectionDivider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 14 },
  invoiceSectionTitle: { fontSize: 13, fontWeight: "800", color: "#1E3A8A", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  metaLabel: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  metaVal: { fontSize: 12, fontWeight: "700", color: "#334155" },
  gridRow: { flexDirection: "row", gap: 16 },
  gridCol: { flex: 1 },
  netSummaryCard: {
    backgroundColor: "#EFF6FF", borderWidth: 1, borderColor: "#BFDBFE",
    borderRadius: 16, padding: 14, alignItems: "center", justify: "center",
  },
  modalFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 14,
    marginTop: 8,
  },
  closeBtn: {
    flex: 1, height: 44, borderRadius: 12, backgroundColor: "#F1F5F9",
    alignItems: "center", justifyContent: "center", marginRight: 10,
  },
  closeBtnText: { fontSize: 14, fontWeight: "700", color: "#475569" },
  modalDownloadBtn: {
    flex: 1.5, height: 44, borderRadius: 12, backgroundColor: "#2563EB",
    flexDirection: "row", alignItems: "center", justifyContent: "center",
  },
  modalDownloadText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});
