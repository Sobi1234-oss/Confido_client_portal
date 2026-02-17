import React, { useMemo, useState } from 'react';
import { 
    View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, 
    ScrollView, Dimensions, Platform 
} from 'react-native';
import { VictoryPie } from 'victory-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/Theme';
import { useAttendanceSummaryQuery, useEvaluationsInfiniteQuery } from '../../apis/queries';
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

    // Queries
    const { data: attendance, isLoading: loadAtt } = useAttendanceSummaryQuery(subscriptionId, dates.from, dates.to);
    const { 
        data: evalData, 
        fetchNextPage, 
        hasNextPage, 
        isLoading: loadEval,
        isFetchingNextPage 
    } = useEvaluationsInfiniteQuery(subscriptionId);

    // Memoized Data
    const allEvaluations = useMemo(() => evalData?.pages.flatMap(p => p.items) || [], [evalData]);
    
    const chartData = useMemo(() => {
        if (!attendance || !Array.isArray(attendance)) return [];
        return attendance.map((item: any) => ({ 
            x: item.status, 
            y: Number(item.Count),
            color: STATUS_COLORS[item.status] || STATUS_COLORS['Default']
        })).filter(i => i.y > 0);
    }, [attendance]);

    const totalClasses = useMemo(() => chartData.reduce((acc, curr) => acc + curr.y, 0), [chartData]);

    const handleConfirm = (date: Date) => {
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        const formatted = `${date.getDate().toString().padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
        onDateChange(pickingType, formatted);
        setPickerVisible(false);
    };

    return (
        <View style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                
                {/* DATE SELECTOR */}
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

                <View style={styles.content}>
                    {/* ATTENDANCE CHART CARD */}
                    <View style={styles.mainCard}>
                        {/* FIXED: Changed div to View */}
                        <View style={styles.cardHeader}>
                            <View>
                                <Text style={styles.titleText}>Attendance Performance</Text>
                                <Text style={styles.subtitleText}>Engagement Metrics</Text>
                            </View>
                            <View style={styles.totalBadge}>
                                <Text style={styles.totalBadgeValue}>{totalClasses}</Text>
                                <Text style={styles.totalBadgeLabel}>TOTAL</Text>
                            </View>
                        </View>

                        {loadAtt ? (
                            <ActivityIndicator color={Colors.primary} style={{ height: 200 }} />
                        ) : (
                            <>
                                <View style={styles.chartContainer}>
                                    <VictoryPie
                                        data={chartData}
                                        colorScale={chartData.map(d => d.color)}
                                        innerRadius={width * 0.22} 
                                        height={width * 0.8} 
                                        width={width * 0.8}  
                                        padAngle={3}
                                        labels={() => null}
                                    />
                                    <View style={styles.chartCenterLabel}>
                                        <Text style={styles.centerNumber}>{totalClasses}</Text>
                                        <Text style={styles.centerText}>CLASSES</Text>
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
                                                <Text style={styles.gridValue}>{item.y} <Text style={styles.gridPercent}>({Math.round((item.y / totalClasses) * 100)}%)</Text></Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            </>
                        )}
                    </View>

                    {/* LATEST EVALUATIONS SECTION */}
                    <View style={styles.evaluationHeaderRow}>
                        <Text style={styles.sectionTitle}>Latest Evaluations</Text>
                        <MaterialCommunityIcons name="star-circle" size={20} color="#F59E0B" />
                    </View>

                    {loadEval ? (
                        <ActivityIndicator color={Colors.primary} style={{ marginTop: 20 }} />
                    ) : allEvaluations.length > 0 ? (
                        <View>
                            {allEvaluations.map((item, idx) => (
                                <View key={item.ID || idx} style={styles.evalCard}>
                                    <View style={[styles.evalIconContainer, { backgroundColor: item.status === 'Pass' ? '#10B981' : '#F59E0B' }]}>
                                        <Feather name={item.status === 'Pass' ? "check-circle" : "star"} size={16} color="#FFF" />
                                        <Text style={styles.evalDateDay}>{item.date ? item.date.split('-')[2] : '--'}</Text>
                                    </View>
                                    
                                    <View style={[
                                        styles.evalContent, 
                                        { backgroundColor: item.status === 'Pass' ? '#10B981' : '#EF4444' }
                                    ]}>
                                        <View style={{ flex: 1, marginRight: 10 }}>
                                            <Text style={styles.evalTitle} numberOfLines={2}>{item.title}</Text>
                                            <Text style={styles.evalDateFull}>{item.date}</Text>
                                        </View>
                                        <View style={styles.evalBadge}>
                                            <Text style={styles.evalPercentage}>{item.percentage}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}

                            {hasNextPage && (
                                <TouchableOpacity 
                                    style={styles.loadMoreBtn} 
                                    onPress={() => fetchNextPage()}
                                    disabled={isFetchingNextPage}
                                >
                                    {isFetchingNextPage ? (
                                        <ActivityIndicator size="small" color={Colors.primary} />
                                    ) : (
                                        <Text style={styles.loadMoreText}>Load More Evaluations</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                        </View>
                    ) : (
                        <View style={styles.emptyEval}>
                            <Text style={styles.emptyText}>No evaluations found</Text>
                        </View>
                    )}
                </View>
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
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    scrollContent: { 
        paddingBottom: 110, // Margin to clear the Tab Bar
        paddingTop: 10 
    },
    dateHeader: {
        flexDirection: 'row', justifyContent: 'space-between', padding: 15,
        backgroundColor: '#FFF', borderBottomWidth: 1, borderBottomColor: '#E2E8F0',
    },
    dateBtn: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9',
        padding: 10, borderRadius: 12, width: '48%', borderWidth: 1, borderColor: '#E2E8F0',
    },
    dateBtnText: { fontSize: 12, fontFamily: Typography.fontMedium, color: '#475569' },
    content: { padding: 15 },
    mainCard: {
        backgroundColor: '#FFF', borderRadius: 24, padding: 20, marginBottom: 25,
        ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10 }, android: { elevation: 5 } }),
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    titleText: { fontSize: 17, fontFamily: Typography.fontBold, color: '#1E293B' },
    subtitleText: { fontSize: 11, color: '#94A3B8' },
    totalBadge: { alignItems: 'center', backgroundColor: '#F1F5F9', padding: 6, borderRadius: 10, minWidth: 50 },
    totalBadgeValue: { fontSize: 14, fontFamily: Typography.fontBold, color: '#1E293B' },
    totalBadgeLabel: { fontSize: 8, color: '#64748B', fontFamily: Typography.fontBold },
    chartContainer: { alignItems: 'center', justifyContent: 'center', marginVertical: -40, height: width * 0.8 },
    chartCenterLabel: { position: 'absolute', alignItems: 'center' },
    centerNumber: { fontSize: 38, fontFamily: Typography.fontBold, color: '#1E293B' },
    centerText: { fontSize: 9, color: '#94A3B8', fontFamily: Typography.fontBold, letterSpacing: 1 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 10 },
    gridItem: { width: '48%', marginBottom: 8 },
    gridItemContent: { backgroundColor: '#F8FAFC', borderRadius: 14, padding: 10, borderWidth: 1, borderColor: '#F1F5F9' },
    gridItemLeft: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    statusDot: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
    gridStatusName: { fontSize: 10, fontFamily: Typography.fontMedium, color: '#64748B', flex: 1 },
    gridValue: { fontSize: 14, fontFamily: Typography.fontBold, color: '#1E293B' },
    gridPercent: { fontSize: 9, color: '#94A3B8' },
    evaluationHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 8 },
    sectionTitle: { fontSize: 18, fontFamily: Typography.fontBold, color: '#1E293B' },
    evalCard: {
        flexDirection: 'row', marginBottom: 12, borderRadius: 16, overflow: 'hidden',
        backgroundColor: '#FFF',
        ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 }, android: { elevation: 3 } }),
    },
    evalIconContainer: { width: 55, justifyContent: 'center', alignItems: 'center', paddingVertical: 12 },
    evalDateDay: { color: '#FFF', fontSize: 12, fontFamily: Typography.fontBold, marginTop: 2 },
    evalContent: { flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 15, paddingVertical: 12 },
    evalTitle: { color: '#FFF', fontSize: 13, fontFamily: Typography.fontBold, lineHeight: 18 },
    evalDateFull: { color: 'rgba(255,255,255,0.7)', fontSize: 10, marginTop: 4 },
    evalBadge: { backgroundColor: '#FFF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
    evalPercentage: { color: '#1E293B', fontSize: 12, fontFamily: Typography.fontBold },
    loadMoreBtn: { padding: 15, alignItems: 'center', backgroundColor: '#FFF', borderRadius: 12, marginTop: 5, borderWidth: 1, borderColor: '#E2E8F0' },
    loadMoreText: { color: Colors.primary, fontFamily: Typography.fontBold, fontSize: 13 },
    emptyEval: { padding: 40, alignItems: 'center' },
    emptyText: { color: '#94A3B8', fontSize: 14 }
});