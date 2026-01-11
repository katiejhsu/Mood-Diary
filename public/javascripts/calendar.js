const monthYear = document.getElementById("month-year");
const calendarBody = document.getElementById("calendar-body");

const postBtn = document.getElementById("post-btn");
const startDateInput = document.getElementById("start-date-input");
const endDateInput = document.getElementById("end-date-input");
const filterBtn = document.getElementById("filter-btn");
const postsContainer = document.getElementById("posts-container");

let currentDate = new Date();
let currentMonth = currentDate.getMonth();
let currentYear = currentDate.getFullYear();

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

const moods = {};

// check to see if user is logged in before loading
async function checkAuthAndLoad() {
  const response = await fetch('/auth-status');
  const data = await response.json();

  if (data.isAuthenticated) {
      loadInitialPosts();
  } else {
      console.log("User not authenticated yet.");
  }
}

// displays the filtered posts when search range is clicked
function renderPosts(posts) {
    if (!postsContainer) {
        console.error("Error: postsContainer element not found in HTML.");
        return;
    }
    postsContainer.innerHTML = ''; 
    
    if (posts.length === 0) {
        postsContainer.innerHTML = '<p style="color: gray; padding: 10px;">No mood logs found in this date range.</p>';
        return;
    }
    
    // Create a styled list container
    const list = document.createElement('div');

    posts.forEach(post => {
        let postStyle = `padding: 10px; border-bottom: 1px solid #eee; align-items: center;`;

        const item = document.createElement('div');
        item.style.cssText = postStyle;

        item.innerHTML = `
            <div>
                <span style="font-weight: bold; font-size: 1.1em;">${post.phrase || 'No phrase recorded'}</span>
                <span style="font-size: 0.9em;">Logged by ${post.username || 'You'}</span>
                <span style="font-size: 0.75em;">Color Hex: ${post.color || 'N/A'}</span>
                <button class="delete-btn" data-post-id="${post.id}">Delete</button>
            </div>
            <span style="font-size: 0.9em; color: #333;">${post.date || 'No Date'}</span>
        `;
        const deleteButton = item.querySelector('.delete-btn');
        deleteButton.addEventListener('click', async () => {
             // Confirm the deletion
             if (confirm("Are you sure you want to delete this mood log?")) {
                await deletePost(post.id); // Call the new delete function
             }
        });
        list.appendChild(item);
    });
    
    postsContainer.appendChild(list);
}
async function deletePost(postId) {
    try {
        const response = await fetch('/posts', { 
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ postID: postId }) // send the ID in the body
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(`Delete failed: ${errorData.error || response.statusText}`);
        }

        const data = await response.json();
        if (data.status === 'success') {
            alert("Mood log deleted successfully.");

            // re-fetch and re-render the posts to update the list
            // check if there are dates in the filter inputs and use them, otherwise use the full list
            const startDate = startDateInput ? startDateInput.value : null;
            const endDate = endDateInput ? endDateInput.value : null;
            
            if (startDate && endDate) {
                fetchPostsByDateRange(startDate, endDate);
            } else {
                fetchPostsByDateRange(); // fetch all posts to refresh the container
            }

            // reload initial posts to update the calendar display (optional but recommended)
            loadInitialPosts();

        } else {
            throw new Error(`Server reported failure: ${JSON.stringify(data)}`);
        }
    } catch (error) {
        console.error('Error deleting post:', error);
        alert(`Failed to delete post: ${error.message}`);
    }
}
async function fetchPostsByDateRange(start, end) {
    if (!postsContainer) return; // Prevent errors if container is missing

    // If start and end are undefined/empty, the backend retrieves all posts
    const endpoint = `/posts?start_date=${start || ''}&end_date=${end || ''}`;
    postsContainer.innerHTML = '<div style="text-align: center; color: gray; padding: 10px;">Loading posts...</div>'; 

    try {
        const response = await fetch(endpoint);

        if (!response.ok) {
            // Read the response text for better error logging
            const errorText = await response.text();
            console.error('API Error Response:', errorText);
            throw new Error(`HTTP error! Status: ${response.status}. Details: ${errorText}`);
        }
        
        const posts = await response.json();
        renderPosts(posts);

    } catch (error) {
        console.error('Error fetching posts:', error);
    }
}


async function loadInitialPosts() {
    try {
        const response = await fetch('/posts');

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! Status: ${response.status}. Details: ${errorText}`);
        }

        const posts = await response.json();
        
        posts.forEach(post => {
            // use the date as the key
            if (post.date) {
              const dateKey = post.date.substring(0, 10);
                moods[dateKey] = { 
                    color: post.color, 
                    phrase: post.phrase 
                };
            }
        });

        renderCalendar(currentMonth, currentYear);

    } catch (error) {
        console.error('Error loading initial posts:', error);
    }
}


// creates different calendar for each month and renders on the page
// for now, only displays colors and date number

function renderCalendar(month, year) {
  monthYear.textContent = `${months[month]} ${year}`;

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  calendarBody.innerHTML = "";

  let date = 1;
  for (let i = 0; i < 6; i++) {
    const row = document.createElement("tr");

    for (let j = 0; j < 7; j++) {
      const cell = document.createElement("td");
      // Styling for the cells
      cell.className = 'p-2 border border-gray-200 text-center relative';

      if (i === 0 && j < firstDay) {
        cell.textContent = "";
      } else if (date > daysInMonth) {
        cell.textContent = "";
      } else {
        cell.textContent = date;
    
        const dateKey = `${year}-${String(month + 1).padStart(2,'0')}-${String(date).padStart(2,'0')}`;
    
        if (moods[dateKey]) {
            cell.style.backgroundColor = moods[dateKey].color;
            cell.title = moods[dateKey].phrase || "";
        }
    
        const phraseBox = document.getElementById("selected-phrase");

        cell.addEventListener("click", () => {
            if (moods[dateKey] && moods[dateKey].phrase) {
                // phraseBox.textContent = `Phrase for ${dateKey}: ${moods[dateKey].phrase}`;
                phraseBox.innerHTML = `<p style="background-color: ${moods[dateKey].color}"> Phrase for ${dateKey}: ${moods[dateKey].phrase}</p>`
            } else {
                phraseBox.textContent = `No phrase logged for ${dateKey}`;
            }
        });
    
        date++;
    }
      row.appendChild(cell);
    }
    calendarBody.appendChild(row);
  }
  
}


document.getElementById("prev-month").addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }
  renderCalendar(currentMonth, currentYear);
});

document.getElementById("next-month").addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }
  renderCalendar(currentMonth, currentYear);
});


if (postBtn) {
    postBtn.addEventListener("click", async () => { 
      const colorSelect = document.getElementById("color-select");
      const phraseInput = document.getElementById("phrase");
      const dateInput = document.getElementById("date-input");

      const color = colorSelect ? colorSelect.value : '';
      const phrase = phraseInput ? phraseInput.value : '';
      const date = dateInput ? dateInput.value : '';

      if (!date) {
        alert("Please select a date."); 
        return;
      }

      try {
        const response = await fetch('/posts', { 
          method: 'POST', 
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            color, 
            phrase, 
            dateInput: date,
          }) 
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Server responded with ${response.status}: ${errorText}`);
        }
        
        const data = await response.json();

        if (data.status === 'success') {
          moods[date] = { color, phrase };
          const selectedDate = new Date(date);
          if (selectedDate.getMonth() === currentMonth && selectedDate.getFullYear() === currentYear) {
            renderCalendar(currentMonth, currentYear);
          }
          if (phraseInput) phraseInput.value = "";
        } else {
          throw new Error(`Failed to log mood: ${data.error}`);
        }
      } catch (error) {
        console.error('Post error:', error);
      }
    });
} else {
    console.error("Error: 'post-btn' element not found. Posting will not work.");
}



if (filterBtn) {
    filterBtn.addEventListener("click", (event) => {
        event.preventDefault(); // prevents the button from submitting the form and reloading the page
        
        const startDate = startDateInput.value;
        const endDate = endDateInput.value;

        if (!startDate || !endDate) {
            alert("Please select both a start and an end date for the search.");
            return;
        }

        console.log(`Attempting to filter posts from: ${startDate} to ${endDate}`);
        
        fetchPostsByDateRange(startDate, endDate);
    });
}

checkAuthAndLoad();