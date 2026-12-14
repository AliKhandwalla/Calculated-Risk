// Gets the inputs and buttons from the HTML
const probability = document.getElementById("probability");
const favorable = document.getElementById("favorable");
const total = document.getElementById("total");

const calculate = document.getElementById("calculate");
const reset = document.getElementById("reset");
const result = document.getElementById("result");

// Calculates the missing variable
calculate.onclick = function() {
    let p = Number(probability.value);
    let f = Number(favorable.value);
    let t = Number(total.value);

    let empty = 0;

    // Counts how many inputs are empty
    if (probability.value === "") {
        empty++;
    }

    if (favorable.value === "") {
        empty++;
    }

    if (total.value === "") {
        empty++;
    }

    // Checks that exactly one value is missing
    if (empty !== 1) {
        result.textContent = "Please enter exactly two values.";
        return;
    }

    // Checks if the entered values are valid
    if (!probability.checkValidity() ||
        !favorable.checkValidity() ||
        !total.checkValidity()) {
        result.textContent = "Please enter valid values.";
        return;
    }

    // Solves for probability
    if (probability.value === "") {
        p = f / t * 100;
    }

    // Solves for favorable outcomes
    else if (favorable.value === "") {
        f = p / 100 * t;
    }

    // Solves for total outcomes
    else {
        if (p === 0) {
            result.textContent = "Cannot determine total outcomes from a probability of 0%.";
            return;
        }

        t = f / (p / 100);
    }

    // Checks whether the calculated values are possible
    if (p < 0 || p > 100 || f < 0 || t <= 0 || f > t) {
        result.textContent = "These values are not possible.";
        return;
    }

    // Checks if the outcome counts are whole numbers
    if (Math.abs(f - Math.round(f)) > 0.000001 ||
        Math.abs(t - Math.round(t)) > 0.000001) {
        result.textContent = "Outcomes must be whole numbers.";
        return;
    }

    // Displays the calculated values
    probability.value = Number(p.toFixed(8));
    favorable.value = Math.round(f);
    total.value = Math.round(t);

    result.textContent = "Calculation successful!";
};

// Clears all the inputs
reset.onclick = function() {
    probability.value = "";
    favorable.value = "";
    total.value = "";
    result.textContent = "";
};
