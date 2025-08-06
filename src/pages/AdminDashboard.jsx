import React, { useState, useEffect } from 'react';
import { Users, TrendingUp, Award, Activity, Settings, LogOut, FileText, CheckSquare } from 'lucide-react';
import RecentActivityTable from '../analytics/components/RecentActivityTable';
import ChatBox from '../analytics/components/ChatBox';
import HackathonPanel from '../analytics/components/HackathonPanel';
import { getAllUsers } from '../firebaseConfig';

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [userActivities, setUserActivities] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    resumesUploaded: 0,
    assessmentsCompleted: 0,
    averageScore: 0
  });
  
  // Load user data on component mount
  useEffect(() => {
    loadUserData();
  }, []);
  
  // Function to load user data and calculate stats
  const loadUserData = async () => {
    setLoading(true);
    try {
      // Get all users
      const allUsers = await getAllUsers();
      setUsers(allUsers);
      
      // Collect user activities
      const activities = [];
      
      // Calculate stats
      let resumeCount = 0;
      let assessmentCount = 0;
      let totalScore = 0;
      let scoreCount = 0;
      
      // Simulate getting data from localStorage for each user
      allUsers.forEach(user => {
        // Check if user has uploaded resume
        const resumeUploaded = localStorage.getItem(`resumeUploaded_${user.id}`) === 'true';
        if (resumeUploaded) {
          resumeCount++;
          activities.push({
            id: `resume_${user.id}`,
            userId: user.id,
            userName: user.displayName,
            type: 'resume_upload',
            timestamp: new Date().toISOString(),
            details: 'Resume uploaded and processed'
          });
        }
        
        // Check if user has completed assessments
        const assessmentResults = localStorage.getItem(`assessmentResults_${user.id}`);
        if (assessmentResults) {
          const results = JSON.parse(assessmentResults);
          assessmentCount += results.length;
          
          // Add each assessment as an activity
          results.forEach(result => {
            activities.push({
              id: `assessment_${result.id || Math.random().toString(36).substr(2, 9)}`,
              userId: user.id,
              userName: user.displayName,
              type: 'assessment_completion',
              timestamp: result.timestamp || new Date().toISOString(),
              details: `Completed ${result.skill} assessment with score ${result.score}%`
            });
            
            // Add to total score for average calculation
            totalScore += result.score;
            scoreCount++;
          });
        }
        
        // Check if user has watched videos
        const completedVideos = localStorage.getItem(`completedVideos_${user.id}`);
        if (completedVideos) {
          const videos = JSON.parse(completedVideos);
          
          // Add each video as an activity
          videos.forEach(video => {
            activities.push({
              id: `video_${video.id || Math.random().toString(36).substr(2, 9)}`,
              userId: user.id,
              userName: user.displayName,
              type: 'video_completion',
              timestamp: video.completedAt || new Date().toISOString(),
              details: `Watched video: ${video.title}`
            });
          });
        }
      });
      
      // Sort activities by timestamp (newest first)
      activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      setUserActivities(activities);
      
      // Update stats
      setStats({
        totalUsers: allUsers.length,
        activeUsers: allUsers.filter(u => 
          localStorage.getItem(`resumeUploaded_${u.id}`) === 'true' || 
          localStorage.getItem(`assessmentResults_${u.id}`) ||
          localStorage.getItem(`completedVideos_${u.id}`)
        ).length,
        resumesUploaded: resumeCount,
        assessmentsCompleted: assessmentCount,
        averageScore: scoreCount > 0 ? Math.round(totalScore / scoreCount) : 0
      });
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'activities', label: 'User Activities', icon: FileText },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'hackathons', label: 'Hackathons', icon: Award },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl font-bold">A</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-500">Manage your platform</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 bg-gray-50 rounded-lg px-3 py-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-semibold">
                    {user.displayName?.charAt(0) || 'A'}
                  </span>
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-medium text-gray-900">{user.displayName}</p>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
              </div>
              
              <button
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon size={20} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="metrics-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users size={20} className="text-blue-600" />
                  </div>
                  <div className="text-sm text-gray-500">
                    Registered users
                  </div>
                </div>
                <div className="metrics-title">Total Users</div>
                <div className="metrics-value">{stats.totalUsers.toLocaleString()}</div>
              </div>

              <div className="metrics-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Activity size={20} className="text-green-600" />
                  </div>
                  <div className="text-sm text-gray-500">
                    Users with activity
                  </div>
                </div>
                <div className="metrics-title">Active Users</div>
                <div className="metrics-value">{stats.activeUsers.toLocaleString()}</div>
              </div>

              <div className="metrics-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <FileText size={20} className="text-indigo-600" />
                  </div>
                  <div className="text-sm text-gray-500">
                    Processed resumes
                  </div>
                </div>
                <div className="metrics-title">Resumes Uploaded</div>
                <div className="metrics-value">{stats.resumesUploaded.toLocaleString()}</div>
              </div>

              <div className="metrics-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <CheckSquare size={20} className="text-yellow-600" />
                  </div>
                  <div className="text-sm text-gray-500">
                    Total assessments taken
                  </div>
                </div>
                <div className="metrics-title">Assessments</div>
                <div className="metrics-value">{stats.assessmentsCompleted.toLocaleString()}</div>
              </div>

              <div className="metrics-card">
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <TrendingUp size={20} className="text-purple-600" />
                  </div>
                  <div className="text-sm text-gray-500">
                    Across all assessments
                  </div>
                </div>
                <div className="metrics-title">Avg Score</div>
                <div className="metrics-value">{stats.averageScore}%</div>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activity */}
              <div className="lg:col-span-2">
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Recent Activity</h2>
                    <p className="card-subtitle">Latest user activities and assessments</p>
                  </div>
                  <RecentActivityTable />
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-6">
                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Quick Actions</h2>
                  </div>
                  <div className="space-y-3">
                    <button className="w-full btn btn-primary">
                      Add New User
                    </button>
                    <button className="w-full btn btn-secondary">
                      Create Assessment
                    </button>
                    <button className="w-full btn btn-secondary">
                      Schedule Hackathon
                    </button>
                    <button className="w-full btn btn-secondary">
                      Generate Report
                    </button>
                  </div>
                </div>

                <div className="card">
                  <div className="card-header">
                    <h2 className="card-title">Platform Status</h2>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Server Status</span>
                      <span className="badge badge-success">Online</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Database</span>
                      <span className="badge badge-success">Connected</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">API Services</span>
                      <span className="badge badge-success">Active</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Last Backup</span>
                      <span className="text-sm text-gray-900">2 hours ago</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">User Management</h2>
              <p className="card-subtitle">Manage platform users and their access</p>
            </div>
            <div className="mb-4 flex justify-between items-center">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search users..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
                <div className="absolute left-3 top-2.5 text-gray-400">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
              <button className="btn btn-primary">
                <span className="mr-2">+</span> Add New User
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Resume
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Assessments
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.length > 0 ? (
                    users.map((user) => {
                      // Get user data from localStorage
                      const resumeUploaded = localStorage.getItem(`resumeUploaded_${user.id}`) === 'true';
                      const assessmentResults = localStorage.getItem(`assessmentResults_${user.id}`);
                      const assessments = assessmentResults ? JSON.parse(assessmentResults) : [];
                      const completedVideos = localStorage.getItem(`completedVideos_${user.id}`);
                      const videos = completedVideos ? JSON.parse(completedVideos) : [];
                      const isActive = resumeUploaded || assessments.length > 0 || videos.length > 0;
                      
                      return (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-purple-800">
                                  {user.displayName?.charAt(0) || 'U'}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{user.displayName}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {resumeUploaded ? (
                                <span className="text-green-600 flex items-center">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                  </svg>
                                  Uploaded
                                </span>
                              ) : (
                                <span className="text-gray-500">Not uploaded</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {assessments.length > 0 ? (
                                <span>{assessments.length} completed</span>
                              ) : (
                                <span className="text-gray-500">None</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <button className="text-indigo-600 hover:text-indigo-900 mr-3">View</button>
                            <button className="text-red-600 hover:text-red-900">Delete</button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                        No users found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'activities' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">User Activities</h2>
              <p className="card-subtitle">Monitor all user activities across the platform</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      User
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Activity Type
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Details
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Timestamp
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {userActivities.length > 0 ? (
                    userActivities.map((activity) => (
                      <tr key={activity.id}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-purple-800">
                                {activity.userName?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{activity.userName}</div>
                              <div className="text-sm text-gray-500">User ID: {activity.userId}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            activity.type === 'resume_upload' ? 'bg-blue-100 text-blue-800' : 
                            activity.type === 'assessment_completion' ? 'bg-green-100 text-green-800' : 
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {activity.type === 'resume_upload' ? 'Resume Upload' : 
                             activity.type === 'assessment_completion' ? 'Assessment' : 
                             'Video Completion'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{activity.details}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(activity.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">
                        No activities found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {activeTab === 'analytics' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Analytics Dashboard</h2>
              <p className="card-subtitle">Detailed platform analytics and insights</p>
            </div>
            <div className="text-center py-8">
              <p className="text-gray-500">Analytics dashboard coming soon...</p>
            </div>
          </div>
        )}

        {activeTab === 'hackathons' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Hackathon Management</h2>
              <p className="card-subtitle">Create and manage coding competitions</p>
            </div>
            <HackathonPanel />
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Platform Settings</h2>
              <p className="card-subtitle">Configure platform settings and preferences</p>
            </div>
            <div className="text-center py-8">
              <p className="text-gray-500">Settings interface coming soon...</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}