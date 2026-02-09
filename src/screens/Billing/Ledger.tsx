import React, { useState, useMemo } from 'react';
import { 
  View, 
  TouchableOpacity, 
  Text, 
  SafeAreaView, 
  StatusBar,
  StyleSheet
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import InternalHeader from '../../components/headers/InternalHeader';
import UniversalFlatList from '../../components/UniversalFlatList';
import { useClientLedgerQuery, useClientProfileQuery } from '../../apis/queries';
import { globalRequestStyles as styles } from '../../screens/Requests/GlobalRequestStyles'; 
import { Colors } from '../../constants/Theme';

// --- INTERFACES ---
interface LedgerTransaction {
  id: string | number;
  date: string;
  description: string;
  debit: number | null;
  credit: number | null;
  balance: number;
  type: string;
  rawDate: Date;
}

// --- SUB-COMPONENT: LedgerItem (Styled like Leave App) ---
const LedgerItem = ({ item }: { item: LedgerTransaction }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isReceipt = item.type === 'Receipt';
  const statusBg = isReceipt ? '#E8F5E9' : '#F1F5F9';
  const statusText = isReceipt ? '#2E7D32' : '#64748B';

  const description = item.description || "No description provided.";
  const shouldShowSeeMore = description.length > 50;
  const displayedDescription = isExpanded 
    ? description 
    : description.slice(0, 50) + (shouldShowSeeMore ? "..." : "");

  return (
    <View style={styles.itemInner}>
      {/* 1. ID and Status Row */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>TRANSACTION ID: </Text>
            <Text style={styles.idValue}>{item.id}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
            <Text style={[styles.statusLabel, { color: statusText }]}>{item.type}</Text>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      {/* 2. Amount Section */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Debit: </Text>
            <Text style={[styles.valueText, { color: '#C62828' }]}>
              {item.debit ? `-$${item.debit.toFixed(2)}` : '--'}
            </Text>
          </View>
          <View style={styles.rowInner}>
            <Text style={styles.label}>Credit: </Text>
            <Text style={[styles.valueText, { color: '#2E7D32' }]}>
              {item.credit ? `+$${item.credit.toFixed(2)}` : '--'}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
      </View>

      {/* 3. Description Section */}
      <View style={styles.section}>
        <Text style={styles.inlineContainer}>
          <Text style={styles.label}>Note: </Text>
          <Text style={styles.valueText}>{displayedDescription}</Text>
          {shouldShowSeeMore && (
            <Text style={styles.seeMoreLink} onPress={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? " Show Less" : " See More"}
            </Text>
          )}
        </Text>
        <View style={styles.divider} />
      </View>

      {/* 4. Footer */}
      <View style={styles.cardFooter}>
        <View style={styles.dateRow}>
          <Feather name="calendar" size={14} color={Colors.blue} style={{ marginRight: 6 }} />
          <Text style={styles.valueText}>{item.date}</Text>
        </View>
        <View style={styles.rowInner}>
          <Text style={styles.label}>Balance: </Text>
          <Text style={[styles.idValue, { color: '#1E293B' }]}>${item.balance.toFixed(2)}</Text>
        </View>
      </View>
    </View>
  );
};

// --- MAIN SCREEN ---
export default function LedgerScreen() {
  const navigation = useNavigation<any>();
  const [fromDate, setFromDate] = useState<Date>(() => {
    const d = new Date();
    d.setMonth(0); d.setDate(1);
    return d;
  });
  const [toDate, setToDate] = useState<Date>(new Date());
  const [isPickerVisible, setPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'from' | 'to'>('from');

  const { data: profile } = useClientProfileQuery();
  const { data: ledgerData, isLoading, refetch } = useClientLedgerQuery();

  const handleConfirm = (date: Date) => {
    if (pickerTarget === 'from') setFromDate(date);
    else setToDate(date);
    setPickerVisible(false);
  };

  const processedData = useMemo(() => {
    if (!ledgerData || !Array.isArray(ledgerData)) return [];
    const parseApiDate = (dateStr: string) => {
      const months: { [key: string]: number } = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
      const parts = dateStr.split('-');
      return parts.length !== 3 ? new Date() : new Date(parseInt(parts[2]), months[parts[1]], parseInt(parts[0]));
    };
    const sortedRawData = [...ledgerData].sort((a, b) => parseApiDate(a.TRANSACTION_DATE).getTime() - parseApiDate(b.TRANSACTION_DATE).getTime());
    let runningBalance = 0;
    const allTransactions = sortedRawData.map((item, index) => {
      const amount = Number(item.AMOUNT) || 0;
      const isCredit = item.TRANSACTION_TYPE === 'Receipt';
      const isDebit = ['Invoice', 'Addition', 'Opening'].includes(item.TRANSACTION_TYPE);
      if (isDebit) runningBalance += amount;
      if (isCredit) runningBalance -= amount;
      return {
        id: item.ID || index,
        date: item.TRANSACTION_DATE,
        rawDate: parseApiDate(item.TRANSACTION_DATE),
        description: item.DESCRIPTION,
        debit: isDebit ? amount : null,
        credit: isCredit ? amount : null,
        balance: runningBalance,
        type: item.TRANSACTION_TYPE
      };
    });
    return allTransactions.filter(item => {
      const time = item.rawDate.getTime();
      return time >= fromDate.getTime() && time <= toDate.setHours(23, 59, 59, 999);
    }).reverse();
  }, [ledgerData, fromDate, toDate]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.mainContainer}>
        <InternalHeader title="Ledger Report" onBackPress={() => navigation.goBack()} />

        {/* KEPT ORIGINAL: Account Balance Card */}
        <View style={localStyles.headerCardWrapper}>
          <View style={localStyles.balanceCardSmall}>
            <View>
              <Text style={localStyles.balanceLabelSmall}>Total Balance</Text>
              <Text style={localStyles.balanceAmountSmall}>
                {profile?.currency || '$'}{Number(profile?.ledger_balance || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </Text>
            </View>
            <View style={localStyles.idBadgeSmall}>
               <Text style={localStyles.clientCodeSmall}>ID: {profile?.client_code || "N/A"}</Text>
            </View>
          </View>
        </View>

        {/* KEPT ORIGINAL: Date Filters */}
        <View style={localStyles.filterContainer}>
          <TouchableOpacity style={localStyles.dateBtn} onPress={() => { setPickerTarget('from'); setPickerVisible(true); }}>
            <Text style={localStyles.dateLabel}>From</Text>
            <View style={localStyles.dateValueBox}>
              <Feather name="calendar" size={14} color={Colors.blue} />
              <Text style={localStyles.dateText}>{fromDate.toISOString().split('T')[0]}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={localStyles.dateBtn} onPress={() => { setPickerTarget('to'); setPickerVisible(true); }}>
            <Text style={localStyles.dateLabel}>To</Text>
            <View style={localStyles.dateValueBox}>
              <Feather name="calendar" size={14} color={Colors.blue} />
              <Text style={localStyles.dateText}>{toDate.toISOString().split('T')[0]}</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.listWrapper}>
          <UniversalFlatList 
            data={processedData}
            isLoading={isLoading}
            onRefresh={refetch}
            renderItem={({ item }: { item: LedgerTransaction }) => <LedgerItem item={item} />}
          />
        </View>

        <DateTimePickerModal
          isVisible={isPickerVisible}
          mode="date"
          onConfirm={handleConfirm}
          onCancel={() => setPickerVisible(false)}
          date={pickerTarget === 'from' ? fromDate : toDate}
        />
      </View>
    </SafeAreaView>
  );
}

const localStyles = StyleSheet.create({
  headerCardWrapper: { paddingHorizontal: 12, paddingTop: 10 },
  balanceCardSmall: { backgroundColor: '#6366F1', padding: 13, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  balanceLabelSmall: { color: 'rgba(255,255,255,0.8)', fontSize: 12 },
  balanceAmountSmall: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  idBadgeSmall: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  clientCodeSmall: { color: '#FFF', fontSize: 11, fontWeight: 'bold' },
  filterContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15, gap: 10 },
  dateBtn: { flex: 1 },
  dateLabel: { fontSize: 11, color: '#64748B', marginBottom: 4, fontWeight: '700', textTransform: 'uppercase' },
  dateValueBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F1F5F9', padding: 12, borderRadius: 10 },
  dateText: { marginLeft: 8, fontSize: 13, color: '#1E293B', fontWeight: '600' },
});