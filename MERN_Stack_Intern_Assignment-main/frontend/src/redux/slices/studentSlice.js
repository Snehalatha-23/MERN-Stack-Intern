import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/api';
import toast from 'react-hot-toast';

/**
 * Student slice using Redux Toolkit
 * Handles all student-related state and async operations
 */

// Initial state
const initialState = {
  // Student list data
  students: [],
  currentStudent: null,
  myProfile: null,
  
  // Pagination
  pagination: {
    currentPage: 1,
    totalPages: 1,
    totalStudents: 0,
    limit: 10,
    hasNextPage: false,
    hasPrevPage: false,
  },
  
  // Filters and search
  filters: {
    search: '',
    course: '',
    status: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
  },
  
  // Statistics
  stats: {
    totalStudents: 0,
    activeStudents: 0,
    averageGPA: 0,
    courseDistribution: [],
    byCourse: [],
    byStatus: [],
  },
  
  // Loading states
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  
  // Error handling
  error: null,
  
  // UI states
  showCreateModal: false,
  showEditModal: false,
  selectedStudentId: null,
};

// Async thunks for student operations

/**
 * Fetch students with pagination and filters
 */
export const fetchStudents = createAsyncThunk(
  'students/fetchStudents',
  async (params = {}, { rejectWithValue }) => {
    try {
      const queryParams = new URLSearchParams();
      
      // Add parameters to query string
      Object.entries(params).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
          queryParams.append(key, value);
        }
      });
      
      const response = await api.get(`/students?${queryParams.toString()}`);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch students';
      return rejectWithValue(message);
    }
  }
);

/**
 * Fetch single student by ID
 */
export const fetchStudentById = createAsyncThunk(
  'students/fetchStudentById',
  async (studentId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/students/${studentId}`);
      return response.data.data.student;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch student';
      return rejectWithValue(message);
    }
  }
);

/**
 * Fetch current student's profile (for student dashboard)
 */
export const fetchMyProfile = createAsyncThunk(
  'students/fetchMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/students/me');
      return response.data.data.student;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch profile';
      return rejectWithValue(message);
    }
  }
);

/**
 * Create new student
 */
export const createStudent = createAsyncThunk(
  'students/createStudent',
  async (studentData, { rejectWithValue }) => {
    try {
      const response = await api.post('/students', studentData);
      toast.success('Student created successfully!');
      return response.data.data.student;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create student';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

/**
 * Update student
 */
export const updateStudent = createAsyncThunk(
  'students/updateStudent',
  async ({ id, studentData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/students/${id}`, studentData);
      toast.success('Student updated successfully!');
      return response.data.data.student;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update student';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

/**
 * Delete student
 */
export const deleteStudent = createAsyncThunk(
  'students/deleteStudent',
  async (studentId, { rejectWithValue }) => {
    try {
      await api.delete(`/students/${studentId}`);
      toast.success('Student deleted successfully!');
      return studentId;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete student';
      toast.error(message);
      return rejectWithValue(message);
    }
  }
);

/**
 * Fetch student statistics
 */
export const fetchStudentStats = createAsyncThunk(
  'students/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/students/stats');
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch statistics';
      return rejectWithValue(message);
    }
  }
);

/**
 * Fetch students by course
 */
export const fetchStudentsByCourse = createAsyncThunk(
  'students/fetchByCourse',
  async ({ course, status = 'active' }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/students/course/${course}?status=${status}`);
      return response.data.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to fetch students by course';
      return rejectWithValue(message);
    }
  }
);

// Student slice
const studentSlice = createSlice({
  name: 'students',
  initialState,
  reducers: {
    // Clear error message
    clearError: (state) => {
      state.error = null;
    },
    
    // Set filters
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    
    // Reset filters
    resetFilters: (state) => {
      state.filters = {
        search: '',
        course: '',
        status: '',
        sortBy: 'createdAt',
        sortOrder: 'desc',
      };
    },
    
    // Set current page
    setCurrentPage: (state, action) => {
      state.pagination.currentPage = action.payload;
    },
    
    // Set page limit
    setPageLimit: (state, action) => {
      state.pagination.limit = action.payload;
      state.pagination.currentPage = 1; // Reset to first page when changing limit
    },
    
    // Show/hide create modal
    toggleCreateModal: (state, action) => {
      state.showCreateModal = action.payload !== undefined ? action.payload : !state.showCreateModal;
    },
    
    // Show/hide edit modal
    toggleEditModal: (state, action) => {
      state.showEditModal = action.payload !== undefined ? action.payload : !state.showEditModal;
      if (!state.showEditModal) {
        state.selectedStudentId = null;
        state.currentStudent = null;
      }
    },
    
    // Set selected student for editing
    setSelectedStudent: (state, action) => {
      state.selectedStudentId = action.payload;
      state.currentStudent = state.students.find(student => student._id === action.payload) || null;
    },
    
    // Clear current student
    clearCurrentStudent: (state) => {
      state.currentStudent = null;
      state.selectedStudentId = null;
    },
    
    // Update student in list after edit
    updateStudentInList: (state, action) => {
      const index = state.students.findIndex(student => student._id === action.payload._id);
      if (index !== -1) {
        state.students[index] = action.payload;
      }
      
      // Update current student if it's the same one
      if (state.currentStudent && state.currentStudent._id === action.payload._id) {
        state.currentStudent = action.payload;
      }
      
      // Update profile if it's the same student
      if (state.myProfile && state.myProfile._id === action.payload._id) {
        state.myProfile = action.payload;
      }
    },
    
    // Remove student from list after deletion
    removeStudentFromList: (state, action) => {
      state.students = state.students.filter(student => student._id !== action.payload);
      state.pagination.totalStudents = Math.max(0, state.pagination.totalStudents - 1);
      
      // Clear current student if it was the deleted one
      if (state.currentStudent && state.currentStudent._id === action.payload) {
        state.currentStudent = null;
        state.selectedStudentId = null;
      }
    },
    
    // Add new student to list
    addStudentToList: (state, action) => {
      // Add to beginning of list for newest first
      state.students.unshift(action.payload);
      state.pagination.totalStudents += 1;
    },
    
    // Set loading states individually
    setLoadingState: (state, action) => {
      const { type, value } = action.payload;
      switch (type) {
        case 'creating':
          state.isCreating = value;
          break;
        case 'updating':
          state.isUpdating = value;
          break;
        case 'deleting':
          state.isDeleting = value;
          break;
        default:
          state.isLoading = value;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch students cases
      .addCase(fetchStudents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.students = action.payload.students;
        state.pagination = action.payload.pagination;
        state.stats = action.payload.stats;
        state.filters = { ...state.filters, ...action.payload.filters };
        state.error = null;
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch student by ID cases
      .addCase(fetchStudentById.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchStudentById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentStudent = action.payload;
        state.error = null;
      })
      .addCase(fetchStudentById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch my profile cases
      .addCase(fetchMyProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchMyProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.myProfile = action.payload;
        state.error = null;
      })
      .addCase(fetchMyProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create student cases
      .addCase(createStudent.pending, (state) => {
        state.isCreating = true;
        state.error = null;
      })
      .addCase(createStudent.fulfilled, (state, action) => {
        state.isCreating = false;
        state.students.unshift(action.payload); // Add to beginning of list
        state.pagination.totalStudents += 1;
        state.showCreateModal = false;
        state.error = null;
      })
      .addCase(createStudent.rejected, (state, action) => {
        state.isCreating = false;
        state.error = action.payload;
      })
      
      // Update student cases
      .addCase(updateStudent.pending, (state) => {
        state.isUpdating = true;
        state.error = null;
      })
      .addCase(updateStudent.fulfilled, (state, action) => {
        state.isUpdating = false;
        
        // Update in students list
        const index = state.students.findIndex(student => student._id === action.payload._id);
        if (index !== -1) {
          state.students[index] = action.payload;
        }
        
        // Update current student
        if (state.currentStudent && state.currentStudent._id === action.payload._id) {
          state.currentStudent = action.payload;
        }
        
        // Update my profile
        if (state.myProfile && state.myProfile._id === action.payload._id) {
          state.myProfile = action.payload;
        }
        
        state.showEditModal = false;
        state.selectedStudentId = null;
        state.error = null;
      })
      .addCase(updateStudent.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload;
      })
      
      // Delete student cases
      .addCase(deleteStudent.pending, (state) => {
        state.isDeleting = true;
        state.error = null;
      })
      .addCase(deleteStudent.fulfilled, (state, action) => {
        state.isDeleting = false;
        
        // Remove from students list
        state.students = state.students.filter(student => student._id !== action.payload);
        state.pagination.totalStudents = Math.max(0, state.pagination.totalStudents - 1);
        
        // Clear current student if it was the deleted one
        if (state.currentStudent && state.currentStudent._id === action.payload) {
          state.currentStudent = null;
          state.selectedStudentId = null;
        }
        
        state.error = null;
      })
      .addCase(deleteStudent.rejected, (state, action) => {
        state.isDeleting = false;
        state.error = action.payload;
      })
      
      // Fetch stats cases
      .addCase(fetchStudentStats.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchStudentStats.fulfilled, (state, action) => {
        state.isLoading = false;
        state.stats = { ...state.stats, ...action.payload };
      })
      .addCase(fetchStudentStats.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Fetch by course cases
      .addCase(fetchStudentsByCourse.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchStudentsByCourse.fulfilled, (state, action) => {
        state.isLoading = false;
        // This could be used to populate a separate course-specific list if needed
      })
      .addCase(fetchStudentsByCourse.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearError,
  setFilters,
  resetFilters,
  setCurrentPage,
  setPageLimit,
  toggleCreateModal,
  toggleEditModal,
  setSelectedStudent,
  clearCurrentStudent,
  updateStudentInList,
  removeStudentFromList,
  addStudentToList,
  setLoadingState,
} = studentSlice.actions;

export default studentSlice.reducer;