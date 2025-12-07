// index.js

// --- Configuration ---
const GITHUB_API_BASE = "https://api.github.com/users";

// --- Step 3: Function to Format Activity Events ---
function formatEvent(event) {
    const eventType = event.type;
    const repoName = event.repo ? event.repo.name : 'an unknown repository';

    switch (eventType) {
        case 'PushEvent': {
            const commitCount = event.payload.commits ? event.payload.commits.length : 0;
            return `- Pushed **${commitCount}** commit${commitCount !== 1 ? 's' : ''} to **${repoName}**`;
        }
        case 'CreateEvent': {
            const refType = event.payload.ref_type;
            const ref = event.payload.ref;
            if (refType === 'repository') {
                return `- Created the repository **${repoName}**`;
            }
            if (refType === 'branch') {
                return `- Created branch **${ref}** in **${repoName}**`;
            }
            return `- Created a new ${refType} in **${repoName}**`;
        }
        case 'WatchEvent': {
            // Starred event
            return `- Starred **${repoName}**`;
        }
        case 'IssuesEvent': {
            const action = event.payload.action;
            const issueNumber = event.payload.issue.number;
            const issueTitle = event.payload.issue.title;
            return `- **${action.charAt(0).toUpperCase() + action.slice(1)}** issue #${issueNumber}: '**${issueTitle}**' in **${repoName}**`;
        }
        case 'PullRequestEvent': {
            const action = event.payload.action;
            const prNumber = event.payload.pull_request.number;
            const prTitle = event.payload.pull_request.title;
            return `- **${action.charAt(0).toUpperCase() + action.slice(1)}** pull request #${prNumber}: '**${prTitle}**' in **${repoName}**`;
        }
        case 'ForkEvent': {
            return `- Forked **${repoName}**`;
        }
        default:
            // Catch-all for less common events
            return `- Performed a **${eventType}** in **${repoName}**`;
    }
}

// --- Step 2: Function to Fetch Activity from API ---
async function fetchActivity(username) {
    const url = `${GITHUB_API_BASE}/${username}/events`;
    
    console.log(`\nFetching recent activity for GitHub user: **${username}**...`);

    try {
        // Use Node's built-in fetch
        // Note: GitHub recommends setting a User-Agent header
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'GitHub-Activity-CLI-Script'
            }
        });

        // Handle HTTP errors
        if (response.status === 404) {
            console.error(`\n❌ Error: GitHub user '**${username}**' not found. Please check the spelling.`);
            process.exit(1); // Exit with a failure code
        }

        if (!response.ok) {
            console.error(`\n❌ An HTTP error occurred: ${response.status} - ${response.statusText}`);
            process.exit(1);
        }

        const activityData = await response.json();

        if (activityData.length === 0) {
            console.log(`\n✅ No recent public activity found for **${username}**.`);
            return;
        }

        console.log("\n--- Recent Public Activity ---");
        
        // Process and display each event
        for (const event of activityData) {
            const formattedLine = formatEvent(event);
            console.log(formattedLine);
        }

    } catch (error) {
        console.error("\n❌ A network or processing error occurred:", error.message);
        process.exit(1);
    }
}

// --- Step 1: Handle Command Line Arguments (The main function) ---
function main() {
    // process.argv is an array of command line arguments.
    // [0] is the node executable path, [1] is the script path (index.js)
    // The username should be at index [2]
    const username = process.argv[2];

    if (!username) {
        console.log("\nUsage: node index.js <username>");
        console.log("Please provide a GitHub username as an argument.");
        process.exit(1); // Exit with a failure code
    }

    // Start the fetching process
    fetchActivity(username);
}

// Execute the main function
main();