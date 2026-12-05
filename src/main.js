
import './style.css';
import { supabase } from './supabaseClient.js';

let currentUser = null;
let students = [];

// HTML ELEMENTS
const studentForm = document.querySelector('#student-form');
const studentId = document.querySelector('#student-id');
const studentNo = document.querySelector('#student-no');
const fullName = document.querySelector('#full-name');
const email = document.querySelector('#student-email');
const studentList = document.querySelector('#student-list');
const appStatus = document.querySelector('#app-status');
const searchInput = document.querySelector('#search-student');

// DISPLAY MESSAGE
function showMessage(message, type = '') {
    appStatus.textContent = message;
    appStatus.className = type;
}

// LOAD STUDENT RECORDS
async function loadStudentRecords() {
    showMessage('Loading student records...');

    const { data, error } = await supabase
        .from('students')
        .select('id, student_no, full_name, email')
        .order('full_name');

    if (error) {
        showMessage('Error: ' + error.message, 'error');
        return;
    }

    students = data || [];
    displayStudents(students);

    showMessage(
        students.length ? 'Student records loaded successfully.' : 'No student records found.',
        'success'
    );
}

// DISPLAY STUDENTS
function displayStudents(records) {
    studentList.innerHTML = '';

    if (records.length === 0) {
        studentList.innerHTML = '<p>No student records found.</p>';
        return;
    }

    records.forEach(student => {
        const item = document.createElement('div');
        item.className = 'student-card';

        const name = document.createElement('h3');
        name.textContent = student.full_name;

        const number = document.createElement('p');
        number.textContent = 'Student No: ' + student.student_no;

        const studentEmail = document.createElement('p');
        studentEmail.textContent = 'Email: ' + student.email;

        const editButton = document.createElement('button');
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => editStudent(student));

        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteStudent(student.id));

        item.append(name, number, studentEmail, editButton, deleteButton);
        studentList.appendChild(item);
    });
}

// ADD OR UPDATE STUDENT
studentForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    const studentData = {
        student_no: studentNo.value.trim(),
        full_name: fullName.value.trim(),
        email: email.value.trim()
    };

    if (!studentData.student_no || !studentData.full_name || !studentData.email) {
        showMessage('Please complete all required fields.', 'error');
        return;
    }

    showMessage('Saving student record...');

    let result;

    if (studentId.value) {
        result = await supabase
            .from('students')
            .update(studentData)
            .eq('id', studentId.value);
    } else {
        result = await supabase
            .from('students')
            .insert([studentData]);
    }

    if (result.error) {
        showMessage('Error: ' + result.error.message, 'error');
        return;
    }

    showMessage(
        studentId.value ? 'Student updated successfully!' : 'Student added successfully!',
        'success'
    );

    studentForm.reset();
    studentId.value = '';

    await loadStudentRecords();
});

// EDIT STUDENT
function editStudent(student) {
    studentId.value = student.id;
    studentNo.value = student.student_no;
    fullName.value = student.full_name;
    email.value = student.email;

    showMessage('Editing student: ' + student.full_name);
}

// DELETE STUDENT
async function deleteStudent(id) {
    const confirmed = confirm('Are you sure you want to delete this student?');

    if (!confirmed) return;

    const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

    if (error) {
        showMessage('Delete failed: ' + error.message, 'error');
        return;
    }

    showMessage('Student deleted successfully!', 'success');
    await loadStudentRecords();
}

// SEARCH STUDENTS
searchInput.addEventListener('input', () => {
    const keyword = searchInput.value.toLowerCase();

    const filteredStudents = students.filter(student =>
        (student.full_name || '').toLowerCase().includes(keyword) ||
        (student.student_no || '').toLowerCase().includes(keyword) ||
        (student.email || '').toLowerCase().includes(keyword)
    );

    displayStudents(filteredStudents);
});

// SIGN IN
const authForm = document.querySelector('#auth-form');
const authEmail = document.querySelector('#auth-email');
const authPassword = document.querySelector('#auth-password');
const authStatus = document.querySelector('#auth-status');

document.querySelector('#signup-button').addEventListener('click', async () => {
    const { error } = await supabase.auth.signUp({
        email: authEmail.value.trim(),
        password: authPassword.value
    });

    authStatus.textContent = error ? error.message : 'Account created. Check your email if confirmation is required.';
});

document.querySelector('#signin-button').addEventListener('click', async () => {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: authEmail.value.trim(),
        password: authPassword.value
    });

    if (error) {
        authStatus.textContent = error.message;
        return;
    }

    currentUser = data.user;
    authStatus.textContent = 'Signed in successfully!';
    await loadStudentRecords();
});

// SIGN OUT
document.querySelector('#signout-button').addEventListener('click', async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        authStatus.textContent = error.message;
        return;
    }

    currentUser = null;
    authStatus.textContent = 'Signed out successfully!';
});

// INITIALIZE
async function initializeApp() {
    const { data } = await supabase.auth.getSession();

    currentUser = data.session?.user || null;

    await loadStudentRecords();
}

initializeApp();
