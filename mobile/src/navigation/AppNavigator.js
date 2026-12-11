// ==========================================
// NAVIGATION SETUP: Bottom Tabs + Stack Navigator
// ==========================================

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { ProductsScreen } from '../screens/ProductsScreen';
import { ProductDetailsScreen } from '../screens/ProductDetailsScreen';
import { CartScreen } from '../screens/CartScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';
import { COLORS } from '../constants/theme';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Stack for Shop Tab: Products List -> Product Details
const ShopStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: COLORS.primary,
        headerTitleStyle: { fontWeight: '700', color: COLORS.textMain },
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="Products"
        component={ProductsScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetails"
        component={ProductDetailsScreen}
        options={{ title: 'Product Details' }}
      />
    </Stack.Navigator>
  );
};

export const AppNavigator = () => {
  const { totalItems } = useCart();
  const { user, isAdmin } = useAuth();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textMuted,
          tabBarStyle: {
            backgroundColor: COLORS.white,
            borderTopColor: COLORS.border,
            height: 62,
            paddingBottom: 8,
            paddingTop: 6,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
          },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName = 'home-outline';
            if (route.name === 'ShopTab') {
              iconName = focused ? 'storefront' : 'storefront-outline';
            } else if (route.name === 'CartTab') {
              iconName = focused ? 'cart' : 'cart-outline';
            } else if (route.name === 'AdminTab') {
              iconName = focused ? 'receipt' : 'receipt-outline';
            } else if (route.name === 'AccountTab') {
              iconName = focused ? 'person' : 'person-outline';
            }
            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen
          name="ShopTab"
          component={ShopStack}
          options={{ title: 'Shop' }}
        />
        <Tab.Screen
          name="CartTab"
          component={CartScreen}
          options={{
            title: 'Cart',
            tabBarBadge: totalItems > 0 ? totalItems : undefined,
            tabBarBadgeStyle: {
              backgroundColor: COLORS.accent,
              color: COLORS.white,
              fontSize: 11,
              fontWeight: '700',
            },
          }}
        />
        {isAdmin && (
          <Tab.Screen
            name="AdminTab"
            component={AdminDashboardScreen}
            options={{ title: 'Orders' }}
          />
        )}
        <Tab.Screen
          name="AccountTab"
          component={LoginScreen}
          options={{ title: user ? 'Account' : 'Login' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};
