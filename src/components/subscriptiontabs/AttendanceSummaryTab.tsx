import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import { VictoryPie } from 'victory-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/Theme';
import { useAttendanceSummaryQuery } from '../../apis/queries';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

const { width } = Dimensions.get('window');

const STATUS_COLORS: any = {
  'Present': '#00d1b2',
  'Done': '#00d1b2',
  'Student On-Leave': '#3273dc',
  'Late': '#ffdd57',
  'Missed': '#ffdd57',
  'Absent': '#ff3860',
  'Student Absent': '#ff3860',
  'Default': '#CBD5E1'
};

interface Props {
  subscriptionId: string;
  dates: { from: string; to: string };
  onDateChange: (type: 'from' | 'to', date: string) => void;
}

export default function AttendanceSummaryTab({ subscriptionId, dates, onDateChange }: Props) {
  const [isPickerVisible, setPickerVisible] = useState(false);
  const [pickingType, setPickingType] = useState<'from' | 'to'>('from');

  const { data: attendance, isLoading } = useAttendanceSummaryQuery(subscriptionId, dates.from, dates.to);

  const formatDateForAPI = (date: Date) => {
    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
    return `${date.getDate().toString().padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
  };

  const chartData = useMemo(() => {
    if (!attendance || !Array.isArray(attendance)) return [];
    return attendance.map((item: any) => ({ 
      x: item.status, 
      y: Number(item.Count),
      color: STATUS_COLORS[item.status] || STATUS_COLORS['Default']
    })).filter(i => i.y > 0);
  }, [attendance]);

  const totalClasses = useMemo(() => 
    chartData.reduce((acc, curr) => acc + curr.y, 0), [chartData]);

  const attendanceRate = useMemo(() => {
    const present = chartData.find(d => d.x === 'Present' || d.x === 'Done')?.y || 0;
    return totalClasses > 0 ? Math.round((present / totalClasses) * 100) : 0;
  }, [chartData, totalClasses]);

  const handleConfirm = (date: Date) => {
    onDateChange(pickingType, formatDateForAPI(date));
    setPickerVisible(false);
  };

  return (
    <View style={styles.container}>
      {/* The paddingBottom: 100 ensures the content scrolls 
          high enough to clear your 70px tab bar 
      */}
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        
        <View style={styles.dateHeader}>
          <TouchableOpacity style={styles.dateBtn} onPress={() => { setPickingType('from'); setPickerVisible(true); }}>
            <Feather name="calendar" size={14} color={Colors.primary} />
            <Text style={styles.dateBtnText}> From: {dates.from}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.dateBtn} onPress={() => { setPickingType('to'); setPickerVisible(true); }}>
            <Feather name="calendar" size={14} color={Colors.primary} />
            <Text style={styles.dateBtnText}> To: {dates.to}</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <ActivityIndicator style={{ marginTop: 50 }} color={Colors.primary} size="large" />
        ) : (
          <View style={styles.content}>
            
            <View style={styles.mainCard}>
              
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.titleText}>Attendance Performance</Text>
                  <Text style={styles.subtitleText}>Real-time engagement metrics</Text>
                </View>
                <View style={styles.totalBadge}>
                   <Text style={styles.totalBadgeValue}>{totalClasses}</Text>
                   <Text style={styles.totalBadgeLabel}>TOTAL</Text>
                </View>
              </View>

              {/* Chart Size Optimized */}
              <View style={styles.chartContainer}>
                <VictoryPie
                  data={chartData}
                  colorScale={chartData.map(d => d.color)}
                  innerRadius={width * 0.22} 
                  height={width * 0.85} 
                  width={width * 0.85}  
                  padAngle={3}
                  labels={() => null}
                />
                <View style={styles.chartCenterLabel}>
                  <Text style={styles.centerNumber}>{totalClasses}</Text>
                  <Text style={styles.centerText}>LOGS</Text>
                </View>
              </View>

              <View style={styles.statsGrid}>
                {chartData.map((item, index) => (
                  <View key={index} style={styles.gridItem}>
                    <View style={styles.gridItemContent}>
                      <View style={styles.gridItemLeft}>
                        <View style={[styles.statusDot, { backgroundColor: item.color }]} />
                        <Text style={styles.gridStatusName} numberOfLines={1}>{item.x}</Text>
                      </View>
                      <View style={styles.gridItemRight}>
                        <Text style={styles.gridValue}>{item.y}</Text>
                        <Text style={styles.gridPercent}>({Math.round((item.y / totalClasses) * 100)}%)</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.footerInfo}>
                <Feather name="check-circle" size={12} color="#94A3B8" />
                <Text style={styles.footerText}> Data synced with Student Management System</Text>
              </View>

            </View>
          </View>
        )}
      </ScrollView>

      <DateTimePickerModal
        isVisible={isPickerVisible}
        mode="date"
        onConfirm={handleConfirm}
        onCancel={() => setPickerVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F2F5' },
  scrollContent: { 
    paddingBottom: 110 // Fixes the overlap with 70px tab bar (70 + 40 extra space)
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  dateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 12,
    width: '48%',
    borderWidth: 1,
    borderColor: '#EDF2F7',
  },
  dateBtnText: { fontSize: 12, fontFamily: Typography.fontMedium, color: '#475569' },
  content: { padding: 15 },

  mainCard: {
    backgroundColor: '#FFF',
    borderRadius: 30,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  titleText: { fontSize: 18, fontFamily: Typography.fontBold, color: '#1A1A1A' },
  subtitleText: { fontSize: 11, color: '#64748B', marginTop: 2 },
  totalBadge: { alignItems: 'center', backgroundColor: '#F0F4F8', padding: 8, borderRadius: 12, minWidth: 60 },
  totalBadgeValue: { fontSize: 16, fontFamily: Typography.fontBold, color: '#1A1A1A' },
  totalBadgeLabel: { fontSize: 8, color: '#64748B', fontFamily: Typography.fontBold },

  healthSection: { marginBottom: 10 },
  healthTextRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8, alignItems: 'center' },
  healthLabel: { fontSize: 10, fontFamily: Typography.fontBold, color: '#64748B', letterSpacing: 1 },
  healthValue: { fontSize: 16, fontFamily: Typography.fontBold, color: '#1A1A1A' },
  progressBarBg: { height: 8, backgroundColor: '#EDF2F7', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#3273dc', borderRadius: 4 },

  chartContainer: { 
    alignItems: 'center', 
    justifyContent: 'center', 
    marginVertical: -30, 
    height: width * 0.85, 
  },
  chartCenterLabel: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  centerNumber: { fontSize: 42, fontFamily: Typography.fontBold, color: '#1A1A1A' },
  centerText: { fontSize: 10, color: '#94A3B8', fontFamily: Typography.fontBold, letterSpacing: 2 },

  statsGrid: { 
    flexDirection: 'row', 
    flexWrap: 'wrap', 
    justifyContent: 'space-between',
    marginTop: 5
  },
  gridItem: { width: '49%', marginBottom: 10 },
  gridItemContent: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#EDF2F7',
    borderRadius: 18,
    padding: 12,
  },
  gridItemLeft: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  statusDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  gridStatusName: { fontSize: 11, fontFamily: Typography.fontMedium, color: '#64748B', flex: 1 },
  gridItemRight: { flexDirection: 'row', alignItems: 'baseline' },
  gridValue: { fontSize: 16, fontFamily: Typography.fontBold, color: '#1A1A1A', marginRight: 4 },
  gridPercent: { fontSize: 9, color: '#94A3B8', fontFamily: Typography.fontMedium },

  footerInfo: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginTop: 15, 
    paddingTop: 15, 
    borderTopWidth: 1, 
    borderTopColor: '#F1F5F9' 
  },
  footerText: { fontSize: 10, color: '#94A3B8', fontStyle: 'italic' }
});