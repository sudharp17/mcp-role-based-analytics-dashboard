# MCP Apps with Claude Code: Build an Interactive Analytics Dashboard
This is the repository for the LinkedIn Learning course `MCP Apps with Claude Code: Build an Interactive Analytics Dashboard'. The full course is available from [LinkedIn Learning][lil-course-url].

![course-name-alt-text][lil-thumbnail-url] 


MCP Apps add graphical interfaces to the connective power of the Model Context Protocol (MCP). In this course, author and data science leader Lillian Pierson teaches you how to build an MCP App that renders an interactive analytics dashboard inside a Claude Code MCP host while enforcing enterprise-style governance patterns. Rather than focusing on generic chat-to-SQL workflows, Lillian shows you how to architect a controlled AI layer in front of business data systems. By the end of this course, you’ll have created a functioning MCP server, a UI resource that renders inside the MCP host, an interactive analytics dashboard, role-based data access enforcement, and an audit log of tool usage. The dashboard analyzes simulated enterprise data provided as CSV files (CRM, billing, product usage, and support), representing exports from real-world business systems.

## Learning objectives
- Design approved, schema-based analytics tools that expose metrics instead of raw queries, aligned with enterprise governance patterns.
- Implement role-aware permissions that control which metrics, filters, and drill-downs users can access.
- Render a true MCP App UI with metric selection, filters, and consistent chart outputs driven by tool results.
- Enable interactive drill-downs while logging every tool invocation for transparency, traceability, and compliance.

See the readme file in the main branch for updated instructions and information._
## Instructions
This repository has branches for each of the videos in the course. You can use the branch pop up menu in github to switch to a specific branch and take a look at the course at that stage, or you can add `/tree/BRANCH_NAME` to the URL to go to the branch you want to access.

## Branches
The branches are structured to correspond to the videos in the course. The naming convention is `CHAPTER#_MOVIE#`. As an example, the branch named `02_03` corresponds to the second chapter and the third video in that chapter. 
Some branches will have a beginning and an end state. These are marked with the letters `b` for "beginning" and `e` for "end". The `b` branch contains the code as it is at the beginning of the movie. The `e` branch contains the code as it is at the end of the movie. The `main` branch holds the final state of the code when in the course.

When switching from one exercise files branch to the next after making changes to the files, you may get a message like this:

    error: Your local changes to the following files would be overwritten by checkout:        [files]
    Please commit your changes or stash them before you switch branches.
    Aborting

To resolve this issue:
	
    Add changes to git using this command: git add .
	Commit changes using this command: git commit -m "some message"

## Installing
1. To use these exercise files, you must have the following installed:
	- [list of requirements for course]
2. Clone this repository into your local machine using the terminal (Mac), CMD (Windows), or a GUI tool like SourceTree.
3. [Course-specific instructions]


[0]: # (Replace these placeholder URLs with actual course URLs)

[lil-course-url]: https://www.linkedin.com/learning/mcp-apps-with-claude-code-build-an-interactive-analytics-dashboard
[lil-thumbnail-url]: https://media.licdn.com/dms/image/v2/D560DAQEc0GGP4EXmyw/learning-public-crop_675_1200/B56Z5MAKERIEAY-/0/1779391570462?e=2147483647&v=beta&t=Du5lzxIshSQ6MHZoSqUOgQ7hFmgTMdL3qCkD3S6P0qQ

