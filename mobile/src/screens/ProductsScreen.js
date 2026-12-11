// ==========================================
// PRODUCTS SCREEN: Catalog, Search, Category Filter, Sort & Error/Loading States
// ==========================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import api, { getErrorMessage } from '../api/axios';
import { COLORS, CATEGORIES, SORT_OPTIONS } from '../constants/theme';
import { ProductCard } from '../components/ProductCard';
import { AdminProductModal } from '../components/AdminProductModal';
import { useAuth } from '../context/AuthContext';

export const ProductsScreen = ({ navigation }) => {
  const { user, isAdmin } = useAuth();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');

  const [adminModalVisible, setAdminModalVisible] = useState(false);

  const fetchProducts = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const params = {};
        if (searchQuery.trim()) params.search = searchQuery.trim();
        if (selectedCategory !== 'All') params.category = selectedCategory;
        if (sortBy !== 'featured') params.sort = sortBy;

        const { data } = await api.get('/products', { params });
        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(getErrorMessage(err, 'Failed to load products'));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [searchQuery, selectedCategory, sortBy]
  );

  // Fetch when filters change (small debounce for typing search)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(false);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  // Refresh when returning from ProductDetails (in case admin edited/deleted)
  useFocusEffect(
    useCallback(() => {
      fetchProducts(true);
    }, [fetchProducts])
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Top App Header */}
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoIcon}>
            <Ionicons name="sparkles" size={18} color={COLORS.white} />
          </View>
          <Text style={styles.brandName}>
            DZELECTRO<Text style={styles.brandAccent}>Store</Text>
          </Text>
        </View>

        <View style={styles.headerActions}>
          {isAdmin && (
            <TouchableOpacity
              style={styles.adminAddBtn}
              onPress={() => setAdminModalVisible(true)}
            >
              <Ionicons name="add" size={18} color={COLORS.white} />
              <Text style={styles.adminAddText}>Add</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.accountPill}
            onPress={() => navigation.navigate('AccountTab')}
          >
            <Ionicons
              name={user ? 'person-circle' : 'log-in-outline'}
              size={18}
              color={COLORS.primary}
            />
            <Text style={styles.accountPillText} numberOfLines={1}>
              {user ? user.name.split(' ')[0] : 'Sign In'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search headphones, cameras, keyboards..."
            placeholderTextColor={COLORS.textDim}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
          {!!searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textDim} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter Pills */}
      <View style={styles.categorySection}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.categoryPill, active && styles.categoryPillActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    active && styles.categoryPillTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Sort & Count Bar */}
      <View style={styles.sortBar}>
        <Text style={styles.countText}>
          {products.length} {products.length === 1 ? 'Product' : 'Products'}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortChips}
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.value;
            return (
              <TouchableOpacity
                key={opt.value}
                style={[styles.sortChip, active && styles.sortChipActive]}
                onPress={() => setSortBy(opt.value)}
              >
                <Text
                  style={[
                    styles.sortChipText,
                    active && styles.sortChipTextActive,
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content Area: Loading / Error / List */}
      {loading && products.length === 0 ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.stateTitle}>Loading catalog...</Text>
          <Text style={styles.stateSubtitle}>
            Connecting to DZ ElectroStore API
          </Text>
        </View>
      ) : error ? (
        <View style={styles.centerState}>
          <Ionicons name="cloud-offline-outline" size={56} color={COLORS.danger} />
          <Text style={styles.stateTitle}>Could not load products</Text>
          <Text style={styles.stateSubtitle}>{error}</Text>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={() => fetchProducts(false)}
          >
            <Ionicons name="refresh" size={18} color={COLORS.white} />
            <Text style={styles.retryBtnText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item._id || String(item.id)}
          numColumns={2}
          columnWrapperStyle={styles.gridRow}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => fetchProducts(true)}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.gridItem}>
              <ProductCard
                product={item}
                onPress={() =>
                  navigation.navigate('ProductDetails', {
                    productId: item._id,
                    initialProduct: item,
                  })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.centerState}>
              <Ionicons name="cube-outline" size={52} color={COLORS.textDim} />
              <Text style={styles.stateTitle}>No matching products</Text>
              <Text style={styles.stateSubtitle}>
                Try changing your search keyword or category filter.
              </Text>
              <TouchableOpacity
                style={styles.retryBtn}
                onPress={handleResetFilters}
              >
                <Text style={styles.retryBtnText}>Clear Filters</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {/* Admin Create Product Modal */}
      <AdminProductModal
        visible={adminModalVisible}
        product={null}
        onClose={() => setAdminModalVisible(false)}
        onSaved={() => fetchProducts(false)}
      />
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  brandAccent: {
    color: COLORS.primary,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adminAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: COLORS.success,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  adminAddText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  accountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    maxWidth: 120,
  },
  accountPillText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  searchWrap: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgMuted,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textMain,
  },
  categorySection: {
    backgroundColor: COLORS.white,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  categoryList: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: COLORS.bgMuted,
  },
  categoryPillActive: {
    backgroundColor: COLORS.primary,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  categoryPillTextActive: {
    color: COLORS.white,
  },
  sortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 10,
  },
  countText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  sortChips: {
    gap: 6,
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  sortChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  sortChipText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  sortChipTextActive: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  gridRow: {
    justifyContent: 'space-between',
    gap: 10,
  },
  gridItem: {
    flex: 1,
    maxWidth: '48.8%',
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    paddingVertical: 48,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textMain,
    marginTop: 14,
    textAlign: 'center',
  },
  stateSubtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
    lineHeight: 20,
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 18,
  },
  retryBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
});
