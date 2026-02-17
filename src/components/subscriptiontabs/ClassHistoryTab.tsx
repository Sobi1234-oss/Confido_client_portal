import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
    View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, 
    FlatList, Platform, Dimensions 
} from 'react-native';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/Theme';
import { useClassHistoryQuery } from '../../apis/queries';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import LoaderBar from '../../components/LoaderBar';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const ListEmptyComponent = ({ isInitialLoading, isFetching, count }: any) => {
    if (isInitialLoading || isFetching || count > 0) return null;
    return (
        <View style={styles.emptyContainer}>
            <View style={styles.iconBackground}>
                <MaterialCommunityIcons name="calendar-search" size={SCREEN_WIDTH * 0.1} color={Colors.primary} />
            </View>
            <Text style={styles.emptyHeading}>No History Found</Text>
            <Text style={styles.emptyText}>There are no class records available for the selected dates.</Text>
        </View>
    );
};

export default function ClassHistoryTab({ subscriptionId, dates, onDateChange }: any) {
    const insets = useSafeAreaInsets();
    const [isPickerVisible, setPickerVisible] = useState(false);
    const [pickingType, setPickingType] = useState<'from' | 'to'>('from');
    
    const [page, setPage] = useState(1);
    const [combinedItems, setCombinedItems] = useState<any[]>([]);
    const [isMoreLoading, setIsMoreLoading] = useState(false);

    const { data, isLoading, isFetching, refetch } = useClassHistoryQuery(
        subscriptionId,
        dates.from,
        dates.to,
        page,
        10 
    );

    useEffect(() => {
        setCombinedItems([]); 
        setPage(1);
    }, [subscriptionId, dates.from, dates.to]);

    useEffect(() => {
        const responseData = (data as any);
        if (responseData?.items) {
            if (page === 1) {
                setCombinedItems(responseData.items);
            } else {
                setCombinedItems(prev => {
                    const existingIds = new Set(prev.map(item => item.ID));
                    const uniqueNewItems = responseData.items.filter((item: any) => !existingIds.has(item.ID));
                    return [...prev, ...uniqueNewItems];
                });
            }
        }
        setIsMoreLoading(false);
    }, [data]);

    const handleSeeMore = useCallback(() => {
        const responseData = (data as any);
        const hasMore = responseData?.items?.length === 10;

        if (!isFetching && !isMoreLoading && hasMore) {
            setIsMoreLoading(true); 
            setPage(prev => prev + 1);
        }
    }, [isFetching, isMoreLoading, data]);

    const renderItem = useCallback(({ item }: { item: any }) => (
        <View style={styles.cardWrapper}>
            <View style={styles.historyCard}>
                <View style={styles.cardHeader}>
                    <View style={styles.dateBadge}>
                        <Feather name="calendar" size={12} color={Colors.primary} />
                        <Text style={styles.dateText}>{item.date}</Text>
                    </View>
                    <View style={[
                        styles.statusBadge, 
                        { backgroundColor: item.status?.toLowerCase().includes('done') ? '#ECFDF5' : '#FEF2F2' }
                    ]}>
                        <View style={[styles.statusDot, { backgroundColor: item.status?.toLowerCase().includes('done') ? '#10B981' : '#DC2626' }]} />
                        <Text style={[
                            styles.statusText, 
                            { color: item.status?.toLowerCase().includes('done') ? '#059669' : '#DC2626' }
                        ]}>
                            {item.status}
                        </Text>
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <Text style={styles.teacherLabel}>Instructor</Text>
                    <Text style={styles.teacherValue}>{item.teacher}</Text>
                    {item.activities && (
                        <View style={styles.activityContainer}>
                            <Text style={styles.activityText} numberOfLines={2}>{item.activities}</Text>
                        </View>
                    )}
                </View>

                <View style={styles.cardFooter}>
                    <View style={styles.durationTag}>
                        <Text style={styles.durationText}>{item.duration ?? 0} mins Session</Text>
                    </View>
                    <Feather name="arrow-right" size={16} color="#CBD5E1" />
                </View>
            </View>
        </View>
    ), []);

    const renderFooter = useMemo(() => {
        const responseData = (data as any);
        const hasMore = responseData?.items?.length === 10;

        if (combinedItems.length === 0) return null;

        if (isMoreLoading || (isFetching && page > 1)) {
            return (
                <View style={styles.footerLoader}>
                    <ActivityIndicator size="small" color={Colors.primary} />
                    <Text style={styles.loaderText}>Fetching older records...</Text>
                </View>
            );
        }

        if (!hasMore) {
            return (
                <View style={styles.endOfList}>
                    <View style={styles.divider} />
                    <Text style={styles.noMoreText}>End of class history</Text>
                    <View style={styles.divider} />
                </View>
            );
        }

        return (
            <TouchableOpacity 
                style={styles.seeMoreBtn} 
                onPress={handleSeeMore}
                activeOpacity={0.7}
            >
                <Text style={styles.seeMoreBtnText}>View Older Records</Text>
                <Feather name="chevron-down" size={18} color={Colors.primary} />
            </TouchableOpacity>
        );
    }, [combinedItems.length, data, isMoreLoading, isFetching, handleSeeMore, page]);

    return (
        <View style={styles.container}>
            {(isLoading || (isFetching && page === 1)) && (
                <View style={styles.fullLoader}>
                    <LoaderBar height={3} />
                </View>
            )}

            <View style={styles.header}>
                <View style={styles.dateHeader}>
                    <TouchableOpacity style={styles.dateBtn} onPress={() => { setPickingType('from'); setPickerVisible(true); }}>
                        <View style={styles.dateBtnTop}>
                            <Text style={styles.dateBtnLabel}>From</Text>
                            <Feather name="calendar" size={12} color="#94A3B8" />
                        </View>
                        <Text style={styles.dateBtnValue}>{dates.from}</Text>
                    </TouchableOpacity>

                    <View style={styles.dateSeparator}>
                        <Feather name="arrow-right" size={16} color="#94A3B8" />
                    </View>

                    <TouchableOpacity style={styles.dateBtn} onPress={() => { setPickingType('to'); setPickerVisible(true); }}>
                        <View style={styles.dateBtnTop}>
                            <Text style={styles.dateBtnLabel}>To</Text>
                            <Feather name="calendar" size={12} color="#94A3B8" />
                        </View>
                        <Text style={styles.dateBtnValue}>{dates.to}</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <FlatList
                data={combinedItems}
                renderItem={renderItem}
                keyExtractor={(item, index) => item.ID?.toString() || `hist-${index}`}
                contentContainerStyle={[
                    styles.listContent, 
                    { paddingBottom: insets.bottom + 110 } // Clear Tab Bar
                ]}
                ListFooterComponent={renderFooter}
                onRefresh={() => { setPage(1); refetch(); }}
                refreshing={false}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <ListEmptyComponent 
                        isInitialLoading={isLoading} 
                        isFetching={isFetching} 
                        count={combinedItems.length} 
                    />
                }
            />

            <DateTimePickerModal
                isVisible={isPickerVisible}
                mode="date"
                onConfirm={(date) => {
                    const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
                    const formatted = `${date.getDate().toString().padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
                    onDateChange(pickingType, formatted);
                    setPickerVisible(false);
                }}
                onCancel={() => setPickerVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FCFCFE' },
    fullLoader: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    header: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 15,
        paddingHorizontal: '5%', // Responsive horizontal padding
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    dateHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    dateBtn: { 
        flex: 1, 
        backgroundColor: '#F8FAFC', 
        padding: 10, 
        borderRadius: 12, 
        borderWidth: 1, 
        borderColor: '#E2E8F0' 
    },
    dateBtnTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
    dateBtnLabel: { fontSize: 10, color: '#64748B', fontFamily: Typography.fontMedium, textTransform: 'uppercase' },
    dateBtnValue: { fontSize: 13, color: '#1E293B', fontFamily: Typography.fontBold },
    dateSeparator: { paddingHorizontal: 10 },
    
    listContent: { 
        paddingHorizontal: '5%', 
        paddingTop: 20,
        alignSelf: 'center',
        width: '100%',
        maxWidth: 600 // Restrict width on tablets for better UX
    },
    cardWrapper: {
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        ...Platform.select({
            ios: { shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.05, shadowRadius: 12 },
            android: { elevation: 3 },
        }),
    },
    historyCard: { padding: 16 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    dateBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F0F7FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, gap: 4 },
    dateText: { fontSize: 12, color: Colors.primary, fontFamily: Typography.fontBold },
    statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, gap: 5 },
    statusDot: { width: 6, height: 6, borderRadius: 3 },
    statusText: { fontSize: 11, fontFamily: Typography.fontBold, textTransform: 'uppercase' },
    
    cardBody: { marginBottom: 15 },
    teacherLabel: { fontSize: 10, color: '#94A3B8', fontFamily: Typography.fontMedium, textTransform: 'uppercase' },
    teacherValue: { fontSize: 15, color: '#1E293B', fontFamily: Typography.fontBold, marginTop: 2 },
    activityContainer: { marginTop: 8, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: '#E2E8F0' },
    activityText: { fontSize: 13, color: '#64748B', lineHeight: 18, fontStyle: 'italic' },
    
    cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F8FAFC' },
    durationTag: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
    durationText: { fontSize: 11, color: '#475569', fontFamily: Typography.fontMedium },

    // PREVIOUS GOOD STYLE: Solid border, clean white background
    seeMoreBtn: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingVertical: 16, 
        backgroundColor: '#FFFFFF', 
        borderRadius: 16, 
        borderWidth: 1, 
        borderColor: '#E2E8F0', 
        marginTop: 10, 
        gap: 10 
    },
    seeMoreBtnText: { color: Colors.primary, fontFamily: Typography.fontBold, fontSize: 14 },
    
    footerLoader: { 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center', 
        paddingVertical: 20,
        gap: 10 
    },
    loaderText: { fontSize: 13, color: '#64748B', fontFamily: Typography.fontMedium },

    endOfList: { flexDirection: 'row', alignItems: 'center', paddingVertical: 30, gap: 10, paddingHorizontal: 20 },
    divider: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
    noMoreText: { color: '#94A3B8', fontSize: 11, fontFamily: Typography.fontMedium },

    emptyContainer: { marginTop: SCREEN_HEIGHT * 0.1, alignItems: 'center' },
    iconBackground: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F0F7FF', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
    emptyHeading: { fontSize: 20, fontFamily: Typography.fontBold, color: '#1E293B', marginBottom: 8 },
    emptyText: { color: '#64748B', textAlign: 'center', paddingHorizontal: 50, fontSize: 14, lineHeight: 20 }
});