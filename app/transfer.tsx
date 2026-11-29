import { useEffect, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { walletApi } from '@/api/wallet';
import { authenticateSensitiveAction } from '@/security/biometrics';
import { useSession } from '@/store/session';
import type { Account } from '@/types/api';

export default function TransferScreen() {
  const [accounts,setAccounts]=useState<Account[]>([]);
  const [from,setFrom]=useState('');
  const [to,setTo]=useState('');
  const [amount,setAmount]=useState('');
  const [description,setDescription]=useState('Personal transfer');
  const [busy,setBusy]=useState(false);
  const [pendingKey,setPendingKey]=useState<string | null>(null);
  const signOut=useSession(s=>s.signOutLocal);

  useEffect(()=>{void walletApi.accounts().then(rows=>{setAccounts(rows);if(rows[0])setFrom(String(rows[0].id));if(rows[1])setTo(String(rows[1].id));}).catch(e=>Alert.alert('Accounts unavailable',e.message));},[]);

  async function submit() {
    const value=Number(amount);
    if(!from||!to||from===to||!Number.isFinite(value)||value<=0){Alert.alert('Check transfer','Choose different accounts and enter a valid amount.');return;}
    const source=accounts.find(a=>String(a.id)===from);
    if(!source){Alert.alert('Invalid account','Select an account you own.');return;}
    Alert.alert('Confirm transfer',`Send ${source.currency} ${value.toFixed(2)}?`,[
      {text:'Cancel',style:'cancel'},
      {text:'Confirm',onPress:()=>{void performTransfer(source.currency,value);}}
    ]);
  }

  async function performTransfer(currency:string,value:number) {
    setBusy(true);
    try {
      const verified=await authenticateSensitiveAction();
      if(!verified) throw new Error('Biometric verification was not completed.');
      // Reuse this key on retry after an ambiguous network failure to avoid duplicate transfers.
      const key=pendingKey ?? Crypto.randomUUID();
      setPendingKey(key);
      const result=await walletApi.transfer({fromAccountId:Number(from),toAccountId:Number(to),amount:value,currency,description},key);
      setPendingKey(null);
      Alert.alert('Transfer submitted',`Status: ${result.status}`,[{text:'Done',onPress:()=>router.back()}]);
    } catch(e) {
      Alert.alert('Transfer not confirmed',e instanceof Error?e.message:'Please check your connection and retry.');
    } finally {setBusy(false);}
  }

  return <View style={styles.container}>
    <Text style={styles.title}>Review your transfer</Text>
    <Text style={styles.hint}>Transfers require device biometric verification.</Text>
    <Text style={styles.label}>From account ID</Text><TextInput value={from} onChangeText={setFrom} keyboardType="number-pad" style={styles.input}/>
    <Text style={styles.label}>To account ID</Text><TextInput value={to} onChangeText={setTo} keyboardType="number-pad" style={styles.input}/>
    <Text style={styles.label}>Amount</Text><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="0.00" style={styles.input}/>
    <Text style={styles.label}>Description</Text><TextInput value={description} onChangeText={setDescription} style={styles.input}/>
    <Pressable style={styles.button} disabled={busy} onPress={submit}>{busy?<ActivityIndicator color="#fff"/>:<Text style={styles.buttonText}>Confirm and transfer</Text>}</Pressable>
    {pendingKey && <Text style={styles.pending}>A transfer attempt is awaiting confirmation. Retry with the same idempotency key.</Text>}
    <Text style={styles.small}>If the network drops after submission, do not create a new transfer. Retry this pending attempt so the API can deduplicate it.</Text>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,padding:22},title:{fontSize:25,fontWeight:'900',color:'#101827'},hint:{color:'#667085',marginVertical:8,marginBottom:22},label:{fontWeight:'700',color:'#344054',marginBottom:6},input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#dfe4ec',borderRadius:10,padding:13,marginBottom:15},button:{backgroundColor:'#315efb',padding:16,borderRadius:12,alignItems:'center',marginTop:8},buttonText:{color:'#fff',fontWeight:'800'},pending:{color:'#9a6700',marginTop:12},small:{color:'#7b8494',fontSize:12,lineHeight:18,marginTop:18}});
