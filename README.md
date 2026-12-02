
# SkyGuard – Airport Resource Manager

### Deadlock Avoidance Using Banker's Algorithm

## 1. About the Project

SkyGuard is an Airport Resource Management System developed to demonstrate the practical implementation of the Banker's Algorithm, a deadlock avoidance algorithm used in Operating Systems.

Airports manage multiple flights that require shared resources such as boarding gates, runways, ground crew, and fuel trucks. Since these resources are limited, improper allocation can lead to resource conflicts and unsafe system states.

SkyGuard simulates this environment and ensures that resources are allocated only when the system remains in a safe state.

## 2. Project Objectives

- Demonstrate the practical application of Banker's Algorithm.
- Manage limited airport resources efficiently.
- Prevent deadlocks through safe resource allocation.
- Identify safe and unsafe system states.
- Visualize resource allocation and process execution.

## 3. Technologies Used

- HTML5 – Structure of the application.
- CSS3 – Styling and responsive user interface.
- JavaScript – Resource management and Banker's Algorithm implementation.

## 4. Resources Managed

| Resource | Description |
|---|---|
| Gates | Aircraft boarding and parking facilities |
| Runways | Aircraft take-off and landing facilities |
| Ground Crew | Personnel required for airport operations |
| Fuel Trucks | Aircraft refuelling facilities |

## 5. Key Features

1. Resource Availability Dashboard – Displays total, allocated, and available resources.
2. Allocation Matrix – Shows Allocation, Maximum Demand, and Need for each flight.
3. Resource Request System – Allows flights to request additional resources.
4. Safety Algorithm – Checks whether granting a request keeps the system safe.
5. Safe Sequence Detection – Identifies a sequence in which all flights can complete.
6. Deadlock Risk Detection – Identifies unsafe states where no safe sequence exists.
7. Flight Departure Simulation – Releases allocated resources when a flight departs.
8. Animated Safety Visualization – Displays the step-by-step execution of the algorithm.
9. Activity Log – Records resource requests, allocations, and system events.
10. Sample Scenarios – Provides predefined scenarios for testing different conditions.

## 6. Banker's Algorithm

The Banker's Algorithm is a deadlock avoidance algorithm that checks whether a resource request can be safely granted.

The system uses the following data structures:

- Available: Number of currently available resources.
- Allocation: Resources currently allocated to each flight.
- Maximum: Maximum resources required by each flight.
- Need: Remaining resources required by each flight.

### Need Calculation

Need = Maximum - Allocation

### Working Procedure

1. Check whether the requested resources are within the flight's remaining Need.
2. Check whether the requested resources are currently Available.
3. Temporarily allocate the requested resources.
4. Execute the Safety Algorithm.
5. If a safe sequence exists, grant the request.
6. Otherwise, reject the request to prevent an unsafe state.

## 7. How to Run the Project

1. Download or clone the project repository.
2. Open the project folder in Visual Studio Code.
3. Open index.html.
4. Run the application using the Live Server extension.
5. Open the application in your browser.

## 8. Testing

The application supports different scenarios:

- Safe Request: Tests successful resource allocation.
- Unsafe Request: Tests whether an allocation creates an unsafe state.
- Exceeds Maximum: Tests requests exceeding a flight's declared maximum requirement.

Users can also modify resource totals, allocations, and maximum demands to experiment with different system states.

## 9. Project Structure

```text
Sky_Guard/
│
├── index.html
├── style.css
├── script.js
└── README.md
```

## 10. Academic Context

- Subject: Operating Systems
- Concept: Deadlock Avoidance – Banker's Algorithm
- Project Type: Interactive Web-Based Simulation

## 11. Conclusion

SkyGuard demonstrates how the Banker's Algorithm can be applied to an airport resource management scenario. It provides an interactive environment to understand resource allocation, safe states, safe sequences, and deadlock avoidance.

---

**SkyGuard – Smarter Resource Allocation, Safer Operations.**
