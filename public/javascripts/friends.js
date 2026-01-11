// Send friend request
async function sendFriendRequest() {
  try {
    const username = document.getElementById('friend-username').value;

    const userRes = await fetch(`/users/search?username=${username}`);
    const userData = await userRes.json();
    
    if (userData.status === 'error') {
      alert(userData.error);
      return;
    }
    
    // Send request
    const res = await fetch('/friends/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId: userData.userId })
    });
    
    const data = await res.json();
    alert(data.status === 'success' ? 'Request sent!' : data.error);
  } catch (error) {
    console.error('Error sending friend request:', error);
    alert('Failed to send friend request');
  }
}

// Show friend requests
async function loadFriendRequests() {
  try {
    const res = await fetch('/friends/requests');
    const data = await res.json();
    
    if (data.status === 'error') {
      document.getElementById('friends-display').innerHTML = `<p>Error: ${data.error}</p>`;
      return;
    }
    
    let html = '<h3>Friend Requests:</h3>';
    
    if (data.requests && data.requests.length > 0) {
      data.requests.forEach(req => {
        html += `<div>${req.username} 
          <button onclick="acceptRequest('${req._id}')">Accept</button>
          <button onclick="rejectRequest('${req._id}')">Reject</button>
        </div>`;
      });
    } else {
      html += '<p>No pending friend requests</p>';
    }
    
    document.getElementById('friends-display').innerHTML = html;
  } catch (error) {
    console.error('Error loading friend requests:', error);
    document.getElementById('friends-display').innerHTML = '<p>Failed to load friend requests</p>';
  }
}

// Show friends list
async function loadFriends() {
  try {
    const res = await fetch('/friends/list');
    const data = await res.json();
    
    if (data.status === 'error') {
      document.getElementById('friends-display').innerHTML = `<p>Error: ${data.error}</p>`;
      return;
    }
    
    let html = '<h3>My Friends:</h3>';
    
    if (data.friends && data.friends.length > 0) {
      data.friends.forEach(friend => {
        html += `<div>${friend.username}</div>`;
      });
    } else {
      html += '<p>No friends yet</p>';
    }
    
    document.getElementById('friends-display').innerHTML = html;
  } catch (error) {
    console.error('Error loading friends:', error);
    document.getElementById('friends-display').innerHTML = '<p>Failed to load friends</p>';
  }
}

// Accept request
async function acceptRequest(id) {
  try {
    const res = await fetch('/friends/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requesterId: id })
    });
    
    const data = await res.json();
    
    if (data.status === 'success') {
      loadFriendRequests(); // Reload to show updated list
    } else {
      alert('Failed to accept request: ' + data.error);
    }
  } catch (error) {
    console.error('Error accepting request:', error);
    alert('Failed to accept request');
  }
}

// Reject request
async function rejectRequest(id) {
  try {
    const res = await fetch('/friends/reject', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ requesterId: id })
    });
    
    const data = await res.json();
    
    if (data.status === 'success') {
      loadFriendRequests(); // Reload to show updated list
    } else {
      alert('Failed to reject request: ' + data.error);
    }
  } catch (error) {
    console.error('Error rejecting request:', error);
    alert('Failed to reject request');
  }
}