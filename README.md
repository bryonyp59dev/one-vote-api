## Description

A [Nest.js](https://github.com/nestjs/nest) REST API project that allows clients to create and participate in polls.

## Project setup

To install this project and run it locally, first clone the project.

### 1) Install dependencies
Then navigate to the root directory and run the following command:

```bash
$ npm install
```

### 2) Configuration

Create a .env file by copying the .env.example file in the root directory and provide values for the empty environment variables.
The `MYSQL_*` env variables will be used for the database connection. The `API_PORT` is the port on which the api will run.

```text
MYSQL_ROOT_PASSWORD=
MYSQL_HOST=localhost
MYSQL_PORT=
MYSQL_USERNAME=
MYSQL_PASSWORD=
MYSQL_DATABASE=polls_db
API_PORT=
```


### 3) Start the docker container

Before you begin, you must have Docker Desktop installed and running on your machine.

To run the database container in the background run the following command:

```bash
$ docker-compose up -d 
```

### 4) Run the application

To start the application run:

```bash
$ npm run start
```

To start the application and automatically watch for changes run:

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
  "question": "What is your favorite breed of dog?",
  "options": [
    "Spaniel",
    "Labrador",
    "Golden Retriever"
  ],
  "closingDate": "2025-12-31T23:59:59Z"
}
```

- **Successful Response:** `201 Created`

```json 
{
  "pollId": "70f9b838-c439-4f49-ac7e-a5aeb17e9deb"
}
```

#### Cast a Vote
Submits a vote for a specific poll option

- **POST** `/poll/:pollUuid/cast-vote`
- **URL Parameters:**
    - `pollUuid`: Poll UUID
- **Example Request Body:**

```json
{
  "userId": "dfca3215-e10b-46cd-9c56-ce4c479b9ebc",
  "vote": "Spaniel"
}
```

- **Successful Response:** `201 CREATED`


#### Get Poll Results
Retrieves current results for a poll

- **GET** `/poll/:pollUuid/results`
- **URL Parameters:**
    - `pollUuid`: Poll UUID
- **Successful Response status:** `200 OK`

```json
{
  "pollId": "70f9b838-c439-4f49-ac7e-a5aeb17e9deb",
  "question": "What is your favorite breed of dog?",
  "totalVotes": 10,
  "options": [
    {
      "text": "Spaniel",
      "votes": 2,
      "percentage": "20.0"
    },
    {
      "text": "Labrador",
      "votes": 4,
      "percentage": "40.0"
    },
    {
      "text": "Golden Retriever",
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
