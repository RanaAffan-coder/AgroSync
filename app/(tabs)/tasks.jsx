import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Dimensions, KeyboardAvoidingView, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- Constants ---

const PRIORITY_LEVELS = ['High', 'Medium', 'Low'];
const TASK_CATEGORIES = ['All', 'Irrigation', 'Fertilizing', 'Harvesting', 'Planting', 'Maintenance', 'Other'];

const INITIAL_TASKS = [
  {
    id: 1, title: 'Irrigate wheat field - Section A',
    category: 'Irrigation', priority: 'High',
    dueDate: '2025-07-01', completed: false,
    notes: 'Water level is critically low in section A',
  },
  {
    id: 2, title: 'Apply NPK fertilizer to corn',
    category: 'Fertilizing', priority: 'High',
    dueDate: '2025-07-02', completed: false,
    notes: 'Use 2 bags per acre',
  },
  {
    id: 3, title: 'Harvest tomatoes - Row 4 to 8',
    category: 'Harvesting', priority: 'Medium',
    dueDate: '2025-07-03', completed: false,
    notes: 'Expected yield: 150kg',
  },
  {
    id: 4, title: 'Plant sugarcane batch 2',
    category: 'Planting', priority: 'Medium',
    dueDate: '2025-07-05', completed: false,
    notes: 'Prepare soil one day before planting',
  },
  {
    id: 5, title: 'Repair irrigation pipe - Field B',
    category: 'Maintenance', priority: 'Low',
    dueDate: '2025-07-08', completed: true,
    notes: 'Pipe cracked near pump station',
  },
];

// Returns styling based on priority level
function getPriorityStyle(priority) {
  const styles = {
    High: { color: '#f44336', bgColor: '#f4433622', borderColor: '#f44336' },
    Medium: { color: '#ff9800', bgColor: '#ff980022', borderColor: '#ff9800' },
    Low: { color: '#4caf50', bgColor: '#4caf5022', borderColor: '#4caf50' },
  };
  return styles[priority] || styles.Low;
}

// Returns icon name based on task category
function getCategoryIcon(category) {
  const icons = {
    Irrigation: 'water-outline',
    Fertilizing: 'flask-outline',
    Harvesting: 'basket-outline',
    Planting: 'leaf-outline',
    Maintenance: 'construct-outline',
    Other: 'ellipsis-horizontal-outline',
  };
  return icons[category] || 'checkbox-outline';
}

// Checks if a task is overdue based on due date
function isOverdue(dueDate, completed) {
  if (completed) return false;
  return new Date(dueDate) < new Date();
}

export default function TasksScreen() {
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All'); // 'All' | 'Pending' | 'Completed'
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [newTask, setNewTask] = useState({
    title: '', category: 'Irrigation',
    priority: 'Medium', dueDate: '', notes: '',
  });
  const [errors, setErrors] = useState({});

  // Filter and search tasks
  const filteredTasks = tasks.filter(task => {
    const matchesCategory = selectedFilter === 'All' || task.category === selectedFilter;
    const matchesStatus =
      selectedStatus === 'All' ||
      (selectedStatus === 'Pending' && !task.completed) ||
      (selectedStatus === 'Completed' && task.completed);
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const validateTask = () => {
    const newErrors = {};
    if (!newTask.title.trim()) newErrors.title = 'Task title is required';
    if (!newTask.dueDate.trim()) newErrors.dueDate = 'Due date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addTask = () => {
    if (!validateTask()) return;
    const task = { ...newTask, id: Date.now(), completed: false };
    setTasks(prev => [task, ...prev]);
    setModalVisible(false);
    resetForm();
  };

  const toggleTaskComplete = useCallback((id) => {
    setTasks(prev =>
      prev.map(task => task.id === id ? { ...task, completed: !task.completed } : task)
    );
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
    setDeleteConfirmId(null);
  }, []);

  const resetForm = () => {
    setNewTask({ title: '', category: 'Irrigation', priority: 'Medium', dueDate: '', notes: '' });
    setErrors({});
  };

  // Summary counts for header
  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;
  const overdueCount = tasks.filter(t => isOverdue(t.dueDate, t.completed)).length;
  const highPriorityCount = tasks.filter(t => t.priority === 'High' && !t.completed).length;

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>

      {/* Header */}
      <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Farm Tasks</Text>
            <Text style={styles.headerSubtitle}>{pendingCount} tasks pending</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Summary Row */}
        <View style={styles.summaryRow}>
          <TaskSummaryCard label="Pending" value={pendingCount} color="#ff9800" icon="time-outline" />
          <TaskSummaryCard label="Completed" value={completedCount} color="#4caf50" icon="checkmark-circle-outline" />
          <TaskSummaryCard label="Overdue" value={overdueCount} color="#f44336" icon="alert-circle-outline" />
          <TaskSummaryCard label="High Priority" value={highPriorityCount} color="#e91e63" icon="flag-outline" />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#5a8a5a" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search tasks..."
            placeholderTextColor="#5a8a5a"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#5a8a5a" />
            </TouchableOpacity>
          )}
        </View>

        {/* Status Filter */}
        <View style={styles.statusRow}>
          {['All', 'Pending', 'Completed'].map(status => (
            <TouchableOpacity
              key={status}
              style={[styles.statusChip, selectedStatus === status && styles.activeStatusChip]}
              onPress={() => setSelectedStatus(status)}
            >
              <Text style={[styles.statusChipText, selectedStatus === status && styles.activeStatusChipText]}>
                {status}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {TASK_CATEGORIES.map(category => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryChip, selectedFilter === category && styles.activeCategoryChip]}
              onPress={() => setSelectedFilter(category)}
            >
              {category !== 'All' && (
                <Ionicons
                  name={getCategoryIcon(category)}
                  size={13}
                  color={selectedFilter === category ? '#fff' : '#5a8a5a'}
                  style={{ marginRight: 4 }}
                />
              )}
              <Text style={[styles.categoryChipText, selectedFilter === category && styles.activeCategoryChipText]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Results Count */}
        <View style={styles.resultsRow}>
          <Text style={styles.resultsText}>
            Showing {filteredTasks.length} of {tasks.length} tasks
          </Text>
        </View>

        {/* Task List */}
        <View style={styles.tasksList}>
          {filteredTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>✅</Text>
              <Text style={styles.emptyTitle}>No tasks found</Text>
              <Text style={styles.emptySubtitle}>Add a new task using the + button</Text>
            </View>
          ) : (
            filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                onToggleComplete={() => toggleTaskComplete(task.id)}
                onDelete={() => setDeleteConfirmId(task.id)}
                showDeleteConfirm={deleteConfirmId === task.id}
                onConfirmDelete={() => deleteTask(task.id)}
                onCancelDelete={() => setDeleteConfirmId(null)}
              />
            ))
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Add Task Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.modalContent}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add New Task</Text>
                <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>

                {/* Task Title */}
                <View style={styles.modalInputWrapper}>
                  <Text style={styles.modalLabel}>Task Title</Text>
                  <TextInput
                    style={[styles.modalInput, errors.title && styles.modalInputError]}
                    placeholder="e.g. Irrigate wheat field"
                    placeholderTextColor="#5a8a5a"
                    value={newTask.title}
                    onChangeText={t => setNewTask({ ...newTask, title: t })}
                  />
                  {errors.title && <Text style={styles.errorText}>⚠ {errors.title}</Text>}
                </View>

                {/* Due Date */}
                <View style={styles.modalInputWrapper}>
                  <Text style={styles.modalLabel}>Due Date</Text>
                  <TextInput
                    style={[styles.modalInput, errors.dueDate && styles.modalInputError]}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor="#5a8a5a"
                    value={newTask.dueDate}
                    onChangeText={t => setNewTask({ ...newTask, dueDate: t })}
                  />
                  {errors.dueDate && <Text style={styles.errorText}>⚠ {errors.dueDate}</Text>}
                </View>

                {/* Notes */}
                <View style={styles.modalInputWrapper}>
                  <Text style={styles.modalLabel}>Notes (Optional)</Text>
                  <TextInput
                    style={[styles.modalInput, styles.modalTextArea]}
                    placeholder="Additional details..."
                    placeholderTextColor="#5a8a5a"
                    value={newTask.notes}
                    onChangeText={t => setNewTask({ ...newTask, notes: t })}
                    multiline
                    numberOfLines={3}
                  />
                </View>

                {/* Priority Selector */}
                <Text style={styles.modalLabel}>Priority</Text>
                <View style={styles.selectorRow}>
                  {PRIORITY_LEVELS.map(priority => {
                    const style = getPriorityStyle(priority);
                    return (
                      <TouchableOpacity
                        key={priority}
                        style={[
                          styles.priorityChip,
                          newTask.priority === priority && {
                            backgroundColor: style.bgColor,
                            borderColor: style.borderColor,
                          }
                        ]}
                        onPress={() => setNewTask({ ...newTask, priority })}
                      >
                        <Text style={[
                          styles.priorityChipText,
                          newTask.priority === priority && { color: style.color }
                        ]}>
                          {priority}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Category Selector */}
                <Text style={styles.modalLabel}>Category</Text>
                <View style={styles.selectorRow}>
                  {TASK_CATEGORIES.filter(c => c !== 'All').map(category => (
                    <TouchableOpacity
                      key={category}
                      style={[styles.selectorChip, newTask.category === category && styles.activeSelectorChip]}
                      onPress={() => setNewTask({ ...newTask, category })}
                    >
                      <Ionicons
                        name={getCategoryIcon(category)}
                        size={13}
                        color={newTask.category === category ? '#fff' : '#5a8a5a'}
                        style={{ marginRight: 4 }}
                      />
                      <Text style={[styles.selectorChipText, newTask.category === category && styles.activeSelectorChipText]}>
                        {category}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={addTask}>
                  <LinearGradient colors={['#4caf50', '#2e7d32']} style={styles.submitGradient}>
                    <Ionicons name="add-circle-outline" size={20} color="#fff" />
                    <Text style={styles.submitText}>Add Task</Text>
                  </LinearGradient>
                </TouchableOpacity>

              </ScrollView>
            </LinearGradient>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </LinearGradient>
  );
}

// Individual task card component
function TaskCard({ task, onToggleComplete, onDelete, showDeleteConfirm, onConfirmDelete, onCancelDelete }) {
  const priorityStyle = getPriorityStyle(task.priority);
  const overdue = isOverdue(task.dueDate, task.completed);

  return (
    <View style={[styles.taskCard, task.completed && styles.taskCardCompleted]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']}
        style={styles.taskCardGradient}
      >
        <View style={styles.taskCardHeader}>

          {/* Checkbox + Title */}
          <TouchableOpacity style={styles.taskLeft} onPress={onToggleComplete}>
            <View style={[styles.checkbox, task.completed && styles.checkboxCompleted]}>
              {task.completed && <Ionicons name="checkmark" size={14} color="#fff" />}
            </View>
            <View style={styles.taskTitleContainer}>
              <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                {task.title}
              </Text>
              {task.notes ? (
                <Text style={styles.taskNotes} numberOfLines={1}>{task.notes}</Text>
              ) : null}
            </View>
          </TouchableOpacity>

          {/* Delete Button */}
          <TouchableOpacity onPress={onDelete} style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={18} color="#f44336" />
          </TouchableOpacity>
        </View>

        {/* Task Meta Row */}
        <View style={styles.taskMetaRow}>
          <View style={[styles.priorityBadge, { backgroundColor: priorityStyle.bgColor, borderColor: priorityStyle.borderColor }]}>
            <Ionicons name="flag-outline" size={11} color={priorityStyle.color} />
            <Text style={[styles.priorityText, { color: priorityStyle.color }]}>{task.priority}</Text>
          </View>

          <View style={styles.categoryBadge}>
            <Ionicons name={getCategoryIcon(task.category)} size={11} color="#5a8a5a" />
            <Text style={styles.categoryText}>{task.category}</Text>
          </View>

          <View style={[styles.dueDateBadge, overdue && styles.dueDateBadgeOverdue]}>
            <Ionicons
              name="calendar-outline"
              size={11}
              color={overdue ? '#f44336' : '#5a8a5a'}
            />
            <Text style={[styles.dueDateText, overdue && styles.dueDateTextOverdue]}>
              {overdue ? '⚠ Overdue · ' : ''}{task.dueDate}
            </Text>
          </View>
        </View>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <View style={styles.deleteConfirm}>
            <Text style={styles.deleteConfirmText}>Delete this task?</Text>
            <View style={styles.deleteConfirmButtons}>
              <TouchableOpacity style={styles.confirmYes} onPress={onConfirmDelete}>
                <Text style={styles.confirmYesText}>Yes, Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmNo} onPress={onCancelDelete}>
                <Text style={styles.confirmNoText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </LinearGradient>
    </View>
  );
}

// Small summary card for header stats
function TaskSummaryCard({ label, value, color, icon }) {
  return (
    <View style={styles.summaryCard}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, color: '#fff', fontFamily: 'Poppins_700Bold' },
  headerSubtitle: { fontSize: 13, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  addButton: { backgroundColor: '#2e7d32', borderRadius: 12, padding: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryCard: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10, paddingVertical: 8, marginHorizontal: 3 },
  summaryValue: { fontSize: 18, fontFamily: 'Poppins_700Bold', marginTop: 4 },
  summaryLabel: { fontSize: 9, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 2, textAlign: 'center' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, marginHorizontal: 16, marginTop: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14 },
  statusRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: 12, gap: 8 },
  statusChip: { flex: 1, paddingVertical: 8, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  activeStatusChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  statusChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeStatusChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  categoryScroll: { paddingHorizontal: 16, marginTop: 12 },
  categoryChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 8, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  activeCategoryChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  categoryChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeCategoryChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  resultsRow: { paddingHorizontal: 16, marginTop: 10 },
  resultsText: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  tasksList: { padding: 16 },
  taskCard: { marginBottom: 10, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  taskCardCompleted: { opacity: 0.6 },
  taskCardGradient: { padding: 14 },
  taskCardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 },
  taskLeft: { flexDirection: 'row', alignItems: 'flex-start', flex: 1, gap: 12 },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: '#5a8a5a', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  checkboxCompleted: { backgroundColor: '#4caf50', borderColor: '#4caf50' },
  taskTitleContainer: { flex: 1 },
  taskTitle: { fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold', lineHeight: 20 },
  taskTitleCompleted: { textDecorationLine: 'line-through', color: '#5a8a5a' },
  taskNotes: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  deleteBtn: { padding: 4 },
  taskMetaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  priorityBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, borderWidth: 1, gap: 3 },
  priorityText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold' },
  categoryBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', gap: 3 },
  categoryText: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  dueDateBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: 'rgba(255,255,255,0.05)', gap: 3 },
  dueDateBadgeOverdue: { backgroundColor: '#f4433622' },
  dueDateText: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  dueDateTextOverdue: { color: '#f44336' },
  deleteConfirm: { marginTop: 10, padding: 12, backgroundColor: 'rgba(244,67,54,0.1)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(244,67,54,0.3)' },
  deleteConfirmText: { color: '#f44336', fontFamily: 'Poppins_600SemiBold', fontSize: 13, marginBottom: 10, textAlign: 'center' },
  deleteConfirmButtons: { flexDirection: 'row', gap: 10 },
  confirmYes: { flex: 1, backgroundColor: '#f44336', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  confirmYesText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 13 },
  confirmNo: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  confirmNoText: { color: '#fff', fontFamily: 'Poppins_600SemiBold', fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, color: '#fff', fontFamily: 'Poppins_700Bold' },
  emptySubtitle: { fontSize: 13, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 8 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', maxHeight: '90%' },
  modalContent: { padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, color: '#fff', fontFamily: 'Poppins_700Bold' },
  modalInputWrapper: { marginBottom: 16 },
  modalLabel: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_600SemiBold', marginBottom: 8 },
  modalInput: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14, borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  modalInputError: { borderColor: '#f44336' },
  modalTextArea: { height: 80, textAlignVertical: 'top' },
  errorText: { color: '#f44336', fontSize: 12, fontFamily: 'Poppins_400Regular', marginTop: 4 },
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  priorityChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  priorityChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  selectorChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  activeSelectorChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  selectorChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeSelectorChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  submitButton: { borderRadius: 12, overflow: 'hidden', marginTop: 8, marginBottom: 20 },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  submitText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 16 },
});