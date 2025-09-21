## Description

A [Nest.js](https://github.com/nestjs/nest) REST API project that allows clients to create and participate in polls.

## Project setup

To install this project and run it locally, please clone the project first, navigate to the root directory and run

```bash
$ npm install
```

### 1) Configuration

Create a .env file by copying the .env.example file in the root directory and replace your_username and your_password
with values of your choosing.

```text
MYSQL_HOST=localhost
MYSQL_PORT=3306
MYSQL_USERNAME=your_username
MYSQL_PASSWORD=your_password
MYSQL_DATABASE=polls_db
```

These environment variables will be used for the database connection.

### 2) Compile and run the project

First run the database container in the background:

```bash
docker-compose up -d 
```

Then to start the application run:

```bash
$ npm run start
```

Or to automatically watch for changes:

```bash
# watch mode
$ npm run start:dev
```

## API Documentation

### Endpoints

#### Create a Poll
Creates a new poll with specified options and closing date

- **POST** `/poll`
- **Example Request Body:**

```json
{
  "question": "What is your favorite color?",
  "options": [
    "Red",
    "Blue",
    "Green"
  ],
  "closingDate": "2025-12-31T23:59:59Z"
}
```

- **Successful Response:** `201 Created`

```json 
{
  "pollId": "123e4567-e89b-12d3-a456-426614174000"
}
```

#### Cast a Vote
Submits a vote for a specific poll option

- **POST** `/poll/:id/cast-vote`
- **URL Parameters:**
    - `id`: Poll UUID
- **Example Request Body:**

```json
{
  "userId": "user-uuid",
  "vote": "Red"
}
```

- **Successful Response:** `201 CREATED`


#### Get Poll Results
Retrieves current results for a poll

- **GET** `/poll/:id/results`
- **URL Parameters:**
    - `id`: Poll UUID
- **Successful Response status:** `200 OK`

```json
{
  "pollId": "123e4567-e89b-12d3-a456-426614174000",
  "question": "What is your favorite color?",
  "totalVotes": 10,
  "options": [
    {
      "text": "Red",
      "votes": 2,
      "percentage": "20.0"
    },
    {
      "text": "Blue",
      "votes": 4,
      "percentage": "40.0"
    },
    {
      "text": "Green",
      "votes": 4,
      "percentage": "40.0"
    }
  ]
}
```

## Database Schema

### Polls Table

| Column Name  | Type         | Constraint  |
|--------------|--------------|-------------|
| id           | UUID         | PRIMARY KEY |
| question     | VARCHAR(255) |             |
| closing_date | DATETIME     |             |

### Poll Options Table

| Column  | Type         | Constraint  |
|---------|--------------|-------------|
| id      | UUID         | PRIMARY KEY |
| poll_id | UUID         | FOREIGN KEY |
| text    | VARCHAR(255) |             |

### Poll Responses Table

| Column             | Type | Constraint  |
|--------------------|------|-------------|
| id                 | UUID | PRIMARY KEY |
| poll_id            | UUID | FOREIGN KEY |
| selected_option_id | UUID | FOREIGN KEY |
| user_id            | UUID |             |

*Additional Constraint:* Unique constraint on (poll_id, user_id)

## Concurrent vote handling strategy

To ensure data consistency and prevent race conditions in a multi-user environment I have implemented the following

### Transaction Isolation Level on `castVote()`
- Uses isolation level `REPEATABLE_READ`
- Prevents both dirty reads and non-repeatable reads
- Ensures that the poll and poll option data remains consistent throughout the transaction
- Offers better performance than `SERIALIZABLE`

### Atomic Vote Recording
  - Records vote response
  - Updates vote count
  - All operations within single transaction

## Run tests

Very minimal unit tests have been created, these can be run using the following command.

```bash
$ npm run test
```
