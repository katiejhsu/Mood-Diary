const friendsSelect = document.getElementById('friends-select');
const friendCalendarContainer = document.getElementById('friend-calendar-container');
const friendMonthYear = document.getElementById('friend-month-year');
const friendCalendarBody = document.getElementById('friend-calendar-body');

let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let friendMoods = {};
let currentFriendId = null;

async function loadFriends() {
    try {
        const response = await fetch('/friend-calendars');
        const data = await response.json();

        data.friends.forEach(friend => {
            const option = document.createElement('option');
            option.value = friend._id;
            option.textContent = friend.username;
            friendsSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading friends:', error);
    }
}

async function loadFriendPosts(friendId) {
    currentFriendId = friendId;
    friendMoods = {};
    
    try {
        const response = await fetch(`/friend-calendars/${friendId}/posts`);
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! Status: ${response.status}. Details: ${errorText}`);
        }

        const posts = await response.json();

        posts.forEach(post => {
            if (post.created_date) {

                // i convert it to a neater date format here
                const date = new Date(post.created_date);
                const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
                
                friendMoods[dateKey] = { 
                    color: post.color, 
                    phrase: post.phrase 
                };
            }
        });

        renderFriendCalendar(currentMonth, currentYear);

    } catch (error) {
        console.error('Error loading friend posts:', error);
    }
}

// same as renderCalendar()
function renderFriendCalendar(month, year) {
    if (!friendMonthYear || !friendCalendarBody) return;

    friendMonthYear.textContent = `${months[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    friendCalendarBody.innerHTML = "";

    let date = 1;
    for (let i = 0; i < 6; i++) {
        const row = document.createElement("tr");

        for (let j = 0; j < 7; j++) {
            const cell = document.createElement("td");
            cell.className = 'p-2 border border-gray-200 text-center relative';

            if (i === 0 && j < firstDay) {
                cell.textContent = "";
            } else if (date > daysInMonth) {
                cell.textContent = "";
            } else {
                cell.textContent = date;
        
                const dateKey = `${year}-${String(month + 1).padStart(2,'0')}-${String(date).padStart(2,'0')}`;
        
                if (friendMoods[dateKey]) {
                    cell.style.backgroundColor = friendMoods[dateKey].color;
                    cell.title = friendMoods[dateKey].phrase || "";
                }
        
                const phraseBox = document.getElementById("friend-selected-phrase");

                cell.addEventListener("click", () => {
                    if (friendMoods[dateKey] && friendMoods[dateKey].phrase) {
                        phraseBox.innerHTML = `<p style="background-color: ${friendMoods[dateKey].color}; padding: 10px;"> Phrase for ${dateKey}: ${friendMoods[dateKey].phrase}</p>`;
                    } else {
                        phraseBox.textContent = `No phrase logged for ${dateKey}`;
                    }
                });
        
                date++;
            }
            row.appendChild(cell);
        }
        friendCalendarBody.appendChild(row);
    }
}

// navigation buttons (same as personal calendar)
document.getElementById("friend-prev-month")?.addEventListener("click", () => {
    currentMonth--;
    if (currentMonth < 0) {
        currentMonth = 11;
        currentYear--;
    }
    renderFriendCalendar(currentMonth, currentYear);
});

document.getElementById("friend-next-month")?.addEventListener("click", () => {
    currentMonth++;
    if (currentMonth > 11) {
        currentMonth = 0;
        currentYear++;
    }
    renderFriendCalendar(currentMonth, currentYear);
});

// select which friends calendar to visit
friendsSelect.addEventListener('change', () => {
    const friendId = friendsSelect.value;
    if (friendId) {
        loadFriendPosts(friendId);
    } else {
        friendCalendarBody.innerHTML = '';
        friendMonthYear.textContent = '';
        document.getElementById("friend-selected-phrase").textContent = 'Click on a date to see the phrase';
    }
});

loadFriends();
