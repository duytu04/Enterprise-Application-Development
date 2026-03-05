import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

interface Student {
  id: number;
  code: string;
  fullName: string;
  address: string;
}

interface Subject {
  id: number;
  code: string;
  name: string;
  credit: number;
}

interface Score {
  id?: number;
  studentId: number;
  subjectId: number;
  score1: number;
  score2: number;
}

interface DisplayRecord {
  scoreId?: number;
  studentCode: string;
  studentName: string;
  studentAddress: string;
  subjectName: string;
  score1: number;
  score2: number;
  credit: number;
  gradeValue: number;
  gradeLetter: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  title = 'Student Information System';
  activeModal: 'student' | 'subject' | 'score' | null = null;
  activeMenuIndex: number | null = null;
  isEditMode: boolean = false;
  editIndex: number | null = null;
  editStudentId: number | null = null;
  editScoreId: number | null = null;

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/api';

  // Form Models
  newStudent = { code: '', fullName: '', address: '' };
  newSubject = { code: '', name: '', credit: 1 };
  newScore: Score = { studentId: 1, subjectId: 1, score1: 0, score2: 0 };

  // Data Signals
  students = signal<Student[]>([]);
  subjects = signal<Subject[]>([]);
  scores = signal<Score[]>([]);

  displayItems = computed<DisplayRecord[]>(() => {
    const sList = this.students();
    const subList = this.subjects();
    const scoreList = this.scores();

    return scoreList.map(score => {
      const student = sList.find(s => s.id === score.studentId);
      const subject = subList.find(sub => sub.id === score.subjectId);

      const gradeValue = Number((0.3 * score.score1 + 0.7 * score.score2).toFixed(2));
      let gradeLetter = 'F';
      if (gradeValue >= 8.5) gradeLetter = 'A';
      else if (gradeValue >= 7.0) gradeLetter = 'B';
      else if (gradeValue >= 5.5) gradeLetter = 'C';
      else if (gradeValue >= 4.0) gradeLetter = 'D';

      return {
        scoreId: score.id,
        studentCode: student?.code || '',
        studentName: student?.fullName || '',
        studentAddress: student?.address || '',
        subjectName: subject?.name || '',
        score1: score.score1,
        score2: score.score2,
        credit: subject?.credit || 0,
        gradeValue,
        gradeLetter
      };
    });
  });

  averageSystemScore = computed(() => {
    const items = this.displayItems();
    if (items.length === 0) return '0.0';
    const total = items.reduce((sum, item) => sum + item.gradeValue, 0);
    return (total / items.length).toFixed(1);
  });

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    forkJoin({
      students: this.http.get<Student[]>(`${this.apiUrl}/students`),
      subjects: this.http.get<Subject[]>(`${this.apiUrl}/subjects`),
      scores: this.http.get<any[]>(`${this.apiUrl}/scores`)
    }).subscribe(res => {
      this.students.set(res.students);
      this.subjects.set(res.subjects);

      const mappedScores = res.scores.map(s => ({
        id: s.id,
        studentId: s.student?.id,
        subjectId: s.subject?.id,
        score1: s.score1,
        score2: s.score2
      }));
      this.scores.set(mappedScores);
    });
  }

  // Methods
  addStudent() {
    if (!this.newStudent.code || !this.newStudent.fullName) return;

    if (this.isEditMode && this.editStudentId !== null) {
      this.http.put(`${this.apiUrl}/students/${this.editStudentId}`, this.newStudent).subscribe(() => {
        this.loadData();
        this.resetStudentForm();
      });
    } else {
      this.http.post(`${this.apiUrl}/students`, this.newStudent).subscribe(() => {
        this.loadData();
        this.resetStudentForm();
      });
    }
  }

  resetStudentForm() {
    this.newStudent = { code: '', fullName: '', address: '' };
    this.activeModal = null;
    this.isEditMode = false;
    this.editStudentId = null;
  }

  addSubject() {
    if (!this.newSubject.code || !this.newSubject.name) return;
    this.http.post(`${this.apiUrl}/subjects`, this.newSubject).subscribe(() => {
      this.loadData();
      this.newSubject = { code: '', name: '', credit: 1 };
      this.activeModal = null;
    });
  }

  openEditStudentModal(studentId: number) {
    const student = this.students().find(s => s.id === studentId);
    if (student) {
      this.newStudent = { code: student.code, fullName: student.fullName, address: student.address };
      this.editStudentId = studentId;
      this.isEditMode = true;
      this.activeModal = 'student';
    }
  }

  addScore() {
    const payload = {
      studentId: this.newScore.studentId,
      subjectId: this.newScore.subjectId,
      score1: this.newScore.score1,
      score2: this.newScore.score2
    };

    if (this.isEditMode && this.editScoreId !== null) {
      this.http.put(`${this.apiUrl}/scores/${this.editScoreId}`, payload).subscribe(() => {
        this.loadData();
        this.resetScoreForm();
      });
    } else {
      this.http.post(`${this.apiUrl}/scores`, payload).subscribe(() => {
        this.loadData();
        this.resetScoreForm();
      });
    }
  }

  resetScoreForm() {
    this.newScore = { studentId: 1, subjectId: 1, score1: 0, score2: 0 };
    if (this.students().length > 0) this.newScore.studentId = this.students()[0].id;
    if (this.subjects().length > 0) this.newScore.subjectId = this.subjects()[0].id;

    this.activeModal = null;
    this.isEditMode = false;
    this.editIndex = null;
    this.editScoreId = null;
  }

  openEditScoreModal(index: number) {
    const score = this.scores()[index];
    this.newScore = { ...score };
    this.editIndex = index;
    this.editScoreId = score.id || null;
    this.isEditMode = true;
    this.activeModal = 'score';
    this.activeMenuIndex = null;
  }

  toggleMenu(index: number, event: Event) {
    event.stopPropagation();
    this.activeMenuIndex = this.activeMenuIndex === index ? null : index;
  }

  closeMenu() {
    this.activeMenuIndex = null;
  }

  deleteScore(index: number) {
    if (confirm('Bạn có chắc chắn muốn xóa bản ghi điểm này không?')) {
      const score = this.scores()[index];
      if (score && score.id) {
        this.http.delete(`${this.apiUrl}/scores/${score.id}`).subscribe(() => {
          this.loadData();
        });
      }
    }
    this.activeMenuIndex = null;
  }
}
