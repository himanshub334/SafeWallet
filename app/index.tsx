import { useEffect, useState } from 'react';
import { View, Text, Pressable, FlatList, RefreshControl, StyleSheet, Alert } from 'react-native';
import { router } from 'expo-router';
import { walletApi } from '@/api/wallet';
import { useSession } from '@/store/session';
import type { Account, LedgerTransaction } from '@/types/api';
import { startInactivityGuard } from '@/security/inactivity';

export default function HomeScreen() {
  const signedIn = useSession(s => s.signedIn);
  const signOut = useSession(s => s.signOutLocal);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<LedgerTransaction[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const rows = await walletApi.accounts();
      setAccounts(rows);
      const first = rows[0];
      setSelected(first?.id ?? null);
      setTransactions(first ? await walletApi.transactions(first.id) : []);
    } catch (e) {
      Alert.alert('Unable to load wallet', e instanceof Error ? e.message : 'Please try again.');
    } finally { setLoading(false); }
  }

  useEffect(() => {
    if (!signedIn) router.replace('/login');
    else void load();
  }, [signedIn]);

  useEffect(() => startInactivityGuard(() => {
    void signOut();
    router.replace('/login');
  }), []);

  if (!signedIn) return null;

  return <View style={styles.container}>
    <Text style={styles.eyebrow}>YOUR WALLET</Text>
    <Text style={styles.heading}>Accounts</Text>
    {accounts.map(a => <Pressable key={a.id} onPress={async () => {
      setSelected(a.id);
      try { setTransactions(await walletApi.transactions(a.id)); }
      catch (e) { Alert.alert('History unavailable', e instanceof Error ? e.message : 'Try again.'); }
    }} style={[styles.account, selected === a.id && styles.selected]}>
      <Text style={styles.accountNumber}>•••• {a.accountNumber.slice(-4)}</Text>
      <Text style={styles.balance}>{a.currency} {Number(a.balance).toFixed(2)}</Text>
    </Pressable>)}
    <Pressable style={styles.primary} onPress={() => router.push('/transfer')}>
      <Text style={styles.primaryText}>Make a transfer</Text>
    </Pressable>
    <View style={styles.row}>
      <Text style={styles.section}>Recent transactions</Text>
      <Pressable onPress={() => void load()}><Text style={styles.link}>Refresh</Text></Pressable>
    </View>
    <FlatList
      data={transactions}
      keyExtractor={item => String(item.id)}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      ListEmptyComponent={<Text style={styles.muted}>No transactions yet.</Text>}
      renderItem={({ item }) => <View style={styles.tx}>
        <View><Text style={styles.txTitle}>{item.description || item.type}</Text><Text style={styles.muted}>{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recent'}</Text></View>
        <Text style={styles.txAmount}>{item.type === 'DEBIT' ? '−' : '+'}{item.currency} {Number(item.amount).toFixed(2)}</Text>
      </View>}
    />
    <Pressable onPress={async () => { await signOut(); router.replace('/login'); }}><Text style={styles.signout}>Sign out</Text></Pressable>
  </View>;
}
const styles = StyleSheet.create({
 container:{flex:1,padding:20},eyebrow:{fontSize:11,letterSpacing:2,color:'#667085',fontWeight:'700',marginTop:8},
 heading:{fontSize:28,fontWeight:'800',color:'#101827',marginVertical:10},account:{backgroundColor:'#fff',padding:18,borderRadius:16,marginBottom:10,borderWidth:1,borderColor:'#e5e9f0'},
 selected:{borderColor:'#315efb'},accountNumber:{color:'#667085',fontSize:13},balance:{fontSize:24,fontWeight:'800',color:'#101827',marginTop:6},
 primary:{backgroundColor:'#315efb',padding:16,borderRadius:12,alignItems:'center',marginVertical:14},primaryText:{color:'#fff',fontWeight:'700'},
 row:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:8},section:{fontSize:18,fontWeight:'800',color:'#101827'},link:{color:'#315efb',fontWeight:'700'},
 tx:{backgroundColor:'#fff',padding:14,borderRadius:12,marginTop:9,flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
 txTitle:{fontWeight:'700',color:'#101827'},muted:{color:'#7b8494',marginTop:4},txAmount:{fontWeight:'700',color:'#101827'},signout:{textAlign:'center',color:'#c0392b',padding:14,fontWeight:'700'}
});
