import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Colors, Typography } from '../../constants/Theme';
import { useClassHistoryQuery } from '../../apis/queries';
import UniversalFlatList from '../../components/UniversalFlatList';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

interface ClassHistoryItem {
    date: string;
    teacher: string;
    activities?: string;
    status: 'Done' | 'Cancelled';
    duration: number;
}

interface ClassHistoryResponse {
    items: ClassHistoryItem[];
}

interface Props {
    subscriptionId: number;
    dates: { from: string; to: string };
    onDateChange: (type: 'from' | 'to', value: string) => void;
}

export default function ClassHistoryTab({ subscriptionId, dates, onDateChange }: Props) {
    const [isPickerVisible, setPickerVisible] = useState(false);
    const [pickingType, setPickingType] = useState<'from' | 'to'>('from');
    const { data, isLoading, refetch } = useClassHistoryQuery(
        subscriptionId,
        dates.from,
        dates.to,
        1,
        100
    );

    const items = (data as ClassHistoryResponse)?.items ?? [];

    const formatDateForAPI = (date: Date) => {
        const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
        return `${date.getDate().toString().padStart(2, '0')}-${months[date.getMonth()]}-${date.getFullYear()}`;
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.historyCard}>
            <View style={styles.row}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.dateText}>{item.date}</Text>
                    <Text style={styles.teacherText}>Teacher: {item.teacher}</Text>
                    {item.activities && (
                        <Text style={styles.activityText} numberOfLines={2}>{item.activities}</Text>
                    )}
                </View>
                <View style={{ alignItems: 'flex-end', marginLeft: 10 }}>
                    <Text style={[styles.status, { color: item.status === 'Done' ? Colors.successText : '#ef4444' }]}>
                        {item.status}
                    </Text>
                    <Text style={styles.duration}>{item.duration || 0} min</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
            <View style={styles.dateHeader}>
                <TouchableOpacity
                    style={styles.dateBtn}
                    onPress={() => { setPickingType('from'); setPickerVisible(true); }}
                >
                    <Feather name="calendar" size={14} color={Colors.primary} />
                    <Text style={styles.dateBtnText}> From: {dates.from}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.dateBtn}
                    onPress={() => { setPickingType('to'); setPickerVisible(true); }}
                >
                    <Feather name="calendar" size={14} color={Colors.primary} />
                    <Text style={styles.dateBtnText}> To: {dates.to}</Text>
                </TouchableOpacity>
            </View>

            <UniversalFlatList
                data={items}
                isLoading={isLoading}
                onRefresh={refetch}
                renderItem={renderItem}
                emptyMessage="No history found for selected dates."
            />
            <DateTimePickerModal
                isVisible={isPickerVisible}
                mode="date"
                onConfirm={(date) => {
                    onDateChange(pickingType, formatDateForAPI(date));
                    setPickerVisible(false);
                }}
                onCancel={() => setPickerVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    dateHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#eee'
    },
    dateBtn: {
        flexDirection: 'row',
        backgroundColor: '#F5F6FA',
        padding: 10,
        borderRadius: 8,
        width: '48%',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EEE'
    },
    dateBtnText: { fontSize: 12, fontFamily: Typography.fontMedium, color: '#333' },
    historyCard: {
        backgroundColor: '#FFF',
        padding: 15,
        marginHorizontal: 15,
        marginTop: 12,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    dateText: { fontFamily: Typography.fontBold, fontSize: 14, color: '#111' },
    teacherText: { fontSize: 12, color: '#666', marginTop: 2 },
    activityText: { fontSize: 11, color: '#888', marginTop: 4, fontStyle: 'italic' },
    status: { fontFamily: Typography.fontBold, fontSize: 12 },
    duration: { fontSize: 11, color: '#999', marginTop: 2 }
});