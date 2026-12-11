// ==========================================
// ADMIN DASHBOARD SCREEN: View & Manage Customer Orders
// Protected by Admin JWT (GET /api/orders, PUT /api/orders/:id, DELETE /api/orders/:id)
// ==========================================

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api, { getErrorMessage } from '../api/axios';
import { COLORS } from '../constants/theme';
import { formatCurrency } from '../utils/formatters';

const STATUS_FILTERS = ['all', 'pending', 'confirmed', 'delivered', 'cancelled'];

const STATUS_COLORS = {
  pending: { bg: '#fef3c7', text: '#b45309' },
  confirmed: { bg: '#e0e7ff', text: '#4338ca' },
  delivered: { bg: '#d1fae5', text: '#065f46' },
  cancelled: { bg: '#fef2f2', text: '#dc2626' },
};

export const AdminDashboardScreen = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const { data } = await api.get('/orders');
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load orders'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOrders(false);
    }, [fetchOrders])
  );

  const handleStatusChange = async (orderId, nextStatus) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}`, { status: nextStatus });
      setOrders((prev) =>
        prev.map((o) => (o._id === orderId ? data : o))
      );
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err, 'Could not update order status'));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteOrder = (order) => {
    Alert.alert(
      'Delete Order',
      `Remove order from ${order.customerName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setUpdatingId(order._id);
            try {
              await api.delete(`/orders/${order._id}`);
              setOrders((prev) => prev.filter((o) => o._id !== order._id));
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err, 'Failed to delete order'));
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ]
    );
  };

  const handleCallPhone = (phone) => {
    Linking.openURL(`tel:${phone}`).catch(() => {});
  };

  const filteredOrders =
    statusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === statusFilter);

  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const totalRevenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.total || 0), 0);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.adminIconWrap}>
            <Ionicons name="shield-checkmark" size={20} color={COLORS.white} />
          </View>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSub}>Customer Orders</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.refreshIconBtn}
          onPress={() => fetchOrders(true)}
        >
          <Ionicons name="refresh" size={20} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Summary Metrics */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{orders.length}</Text>
          <Text style={styles.statLabel}>Total Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: '#b45309' }]}>
            {pendingCount}
          </Text>
          <Text style={styles.statLabel}>Pending</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statValue, { color: COLORS.success }]}>
            {formatCurrency(totalRevenue)}
          </Text>
          <Text style={styles.statLabel}>Revenue</Text>
        </View>
      </View>

      {/* Status Filter Pills */}
      <View style={styles.filterWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
        >
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                style={[styles.filterPill, active && styles.filterPillActive]}
                onPress={() => setStatusFilter(st)}
              >
                <Text
                  style={[
                    styles.filterText,
                    active && styles.filterTextActive,
                  ]}
                >
                  {st.charAt(0).toUpperCase() + st.slice(1)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Content */}
      {loading && orders.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateTitle}>Loading orders...</Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Ionicons name="cloud-offline-outline" size={50} color={COLORS.danger} />
          <Text style={styles.stateTitle}>Could not load orders</Text>
          <Text style={styles.stateSub}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => fetchOrders(false)}
          >
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchOrders(true)}
              colors={[COLORS.primary]}
            />
          }
          renderItem={({ item }) => {
            const badge = STATUS_COLORS[item.status] || STATUS_COLORS.pending;
            const isBusy = updatingId === item._id;

            return (
              <View style={styles.orderCard}>
                {/* Order Top Row */}
                <View style={styles.orderTop}>
                  <View>
                    <Text style={styles.orderId}>
                      Order #{item._id.slice(-6).toUpperCase()}
                    </Text>
                    <Text style={styles.orderDate}>
                      {new Date(item.createdAt).toLocaleString()}
                    </Text>
                  </View>

                  <View style={[styles.statusBadge, { backgroundColor: badge.bg }]}>
                    <Text style={[styles.statusText, { color: badge.text }]}>
                      {item.status.toUpperCase()}
                    </Text>
                  </View>
                </View>

                {/* Customer Name & Phone */}
                <View style={styles.customerBox}>
                  <View style={styles.customerRow}>
                    <Ionicons name="person" size={16} color={COLORS.primary} />
                    <Text style={styles.customerName}>{item.customerName}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.customerRow}
                    onPress={() => handleCallPhone(item.customerPhone)}
                  >
                    <Ionicons name="call" size={16} color={COLORS.success} />
                    <Text style={styles.customerPhone}>{item.customerPhone}</Text>
                  </TouchableOpacity>
                </View>

                {/* Ordered Items */}
                <View style={styles.itemsBox}>
                  {item.items.map((line, idx) => (
                    <View key={idx} style={styles.itemLine}>
                      <Text style={styles.itemLineName} numberOfLines={1}>
                        {line.quantity}x {line.name}
                      </Text>
                      <Text style={styles.itemLinePrice}>
                        {formatCurrency(line.price * line.quantity)}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Total */}
                <View style={styles.totalRow}>
                  <Text style={styles.totalLabel}>Order Total</Text>
                  <Text style={styles.totalVal}>
                    {formatCurrency(item.total)}
                  </Text>
                </View>

                {/* Admin Actions */}
                <View style={styles.actionsRow}>
                  {item.status === 'pending' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.confirmBtn]}
                      onPress={() => handleStatusChange(item._id, 'confirmed')}
                      disabled={isBusy}
                    >
                      <Text style={styles.confirmBtnText}>Confirm</Text>
                    </TouchableOpacity>
                  )}

                  {(item.status === 'pending' || item.status === 'confirmed') && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.deliverBtn]}
                      onPress={() => handleStatusChange(item._id, 'delivered')}
                      disabled={isBusy}
                    >
                      <Text style={styles.deliverBtnText}>Delivered</Text>
                    </TouchableOpacity>
                  )}

                  {item.status !== 'cancelled' && item.status !== 'delivered' && (
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.cancelBtn]}
                      onPress={() => handleStatusChange(item._id, 'cancelled')}
                      disabled={isBusy}
                    >
                      <Text style={styles.cancelBtnText}>Cancel</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity
                    style={styles.deleteIconBtn}
                    onPress={() => handleDeleteOrder(item)}
                    disabled={isBusy}
                  >
                    <Ionicons name="trash-outline" size={17} color={COLORS.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            );
          }}
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Ionicons name="receipt-outline" size={50} color={COLORS.textDim} />
              <Text style={styles.stateTitle}>No orders yet</Text>
              <Text style={styles.stateSub}>
                Orders placed from the Cart will appear here automatically.
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  adminIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  refreshIconBtn: {
    padding: 8,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 12,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginTop: 2,
  },
  filterWrap: {
    paddingVertical: 10,
  },
  filterList: {
    paddingHorizontal: 14,
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  filterTextActive: {
    color: COLORS.white,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 24,
    gap: 12,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  orderTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  orderId: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  orderDate: {
    fontSize: 11.5,
    color: COLORS.textDim,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
  },
  customerBox: {
    backgroundColor: COLORS.bgPage,
    borderRadius: 10,
    padding: 10,
    gap: 6,
    marginBottom: 10,
  },
  customerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  customerPhone: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  itemsBox: {
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    gap: 4,
    marginBottom: 8,
  },
  itemLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  itemLineName: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textMain,
  },
  itemLinePrice: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  totalVal: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  confirmBtn: {
    backgroundColor: COLORS.primaryLight,
  },
  confirmBtnText: {
    color: COLORS.primary,
    fontSize: 12.5,
    fontWeight: '700',
  },
  deliverBtn: {
    backgroundColor: COLORS.successLight,
  },
  deliverBtnText: {
    color: '#065f46',
    fontSize: 12.5,
    fontWeight: '700',
  },
  cancelBtn: {
    backgroundColor: COLORS.dangerLight,
  },
  cancelBtnText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '700',
  },
  deleteIconBtn: {
    padding: 8,
    borderRadius: 9,
    backgroundColor: COLORS.bgMuted,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textMain,
    marginTop: 12,
  },
  stateSub: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
  },
  retryBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryBtnText: {
    color: COLORS.white,
    fontWeight: '700',
  },
});
