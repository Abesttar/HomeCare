import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { onAuthStateChanged, User } from 'firebase/auth';

import { auth } from '../services/firebase';
import { initDatabase } from '../services/database';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import RecordFormScreen from '../screens/RecordFormScreen';
import RecordDetailScreen from '../screens/RecordDetailScreen';
import RecordEditScreen from '../screens/RecordEditScreen'; 
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import ChangePasswordScreen from '../screens/ChangePasswordScreen';
import HelpScreen from '../screens/HelpScreen';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: { refresh?: boolean }; // <--- Update type
  RecordForm: undefined;
  RecordDetail: { record: any };
  RecordEdit: { record: any }; // <--- Screen Baru
  Profile: undefined;
  EditProfile: undefined;
  ChangePassword: undefined;
  Help: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initDatabase();
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <>
            <Stack.Screen name="Home">
              {(props) => <HomeScreen {...props} user={user} />}
            </Stack.Screen>
            <Stack.Screen name="RecordDetail" component={RecordDetailScreen} />
            <Stack.Screen 
              name="RecordForm" 
              component={RecordFormScreen} 
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            {/* Screen Edit Baru */}
            <Stack.Screen 
              name="RecordEdit" 
              component={RecordEditScreen} 
              options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
            />
            
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen name="EditProfile" component={EditProfileScreen} />
            <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
            <Stack.Screen name="Help" component={HelpScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}