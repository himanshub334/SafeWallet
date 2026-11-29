import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { apiRequest } from '@/api/client';
import { useSession } from '@/store/session';
import type { AuthResponse } from '@/types/api';
import { authenticateSensitiveAction } from '@/security/biometrics';

export default function LoginScreen() {
  const setSession = useSession(s => s.setSession);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function login() {
    setBusy(true);
    try {
      const result = await apiRequest<AuthResponse>('/api/auth/login', {
        method: 'POST', auth: false,
        body: JSON.stringify({ email: email.trim(), password })
      });
      await setSession(result);
      router.replace('/');
    } catch (e) {
      Alert.alert('Sign-in failed', e instanceof Error ? e.message : 'Please try again.');
    } finally { setBusy(false); }
  }

  async function biometricDemo() {
    const ok = await authenticateSensitiveAction();
    if (!ok) Alert.alert('Biometrics unavailable', 'Sign in with your password first, and enable device biometrics.');
    else Alert.alert('Device verified', 'Biometric check passed locally. Continue with an authenticated session.');
  }

  return <View style={styles.container}>
    <Text style={styles.logo}>SafeWallet</Text>
    <Text style={styles.subtitle}>Secure access to your money</Text>
    <Text style={styles.label}>Email</Text>
    <TextInput autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} placeholder="you@example.com" style={styles.input} />
    <Text style={styles.label}>Password</Text>
    <TextInput secureTextEntry value={password} onChangeText={setPassword} placeholder="Your password" style={styles.input} />
    <Pressable style={styles.button} onPress={login} disabled={busy}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign in</Text>}
    </Pressable>
    <Pressable style={styles.secondary} onPress={biometricDemo}><Text style={styles.secondaryText}>Test biometric authentication</Text></Pressable>
    <Text style={styles.note}>Your credentials are sent only to the configured API over HTTPS in production.</Text>
  </View>;
}
const styles=StyleSheet.create({container:{flex:1,padding:24,justifyContent:'center'},logo:{fontSize:34,fontWeight:'900',color:'#101827'},subtitle:{color:'#667085',marginBottom:34,marginTop:6},label:{fontWeight:'700',color:'#344054',marginBottom:7},input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#dfe4ec',borderRadius:12,padding:14,marginBottom:18},button:{backgroundColor:'#315efb',padding:16,borderRadius:12,alignItems:'center'},buttonText:{color:'#fff',fontWeight:'800'},secondary:{padding:15,alignItems:'center'},secondaryText:{color:'#315efb',fontWeight:'700'},note:{fontSize:12,color:'#7b8494',textAlign:'center',marginTop:22,lineHeight:18}});
