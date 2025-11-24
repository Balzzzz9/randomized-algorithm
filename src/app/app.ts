import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Monte Carlo Simulation');
  
  // Simulation state
  totalPoints = signal(0);
  pointsInCircle = signal(0);
  estimatedPi = signal(0);
  accuracy = signal(0);
  isRunning = signal(false);
  
  // Visualization points
  points = signal<{x: number, y: number, inside: boolean}[]>([]);
  
  // Animation control
  private animationId: number | null = null;
  
  /**
   * Monte Carlo method 
   */
  startSimulation(iterations: number = 1000) {
    this.resetSimulation();
    this.isRunning.set(true);
    
    let count = 0;
    const batchSize = 10;
    
    const runBatch = () => {
      if (count >= iterations || !this.isRunning()) {
        this.isRunning.set(false);
        return;
      }
      
      // Process batch of points
      for (let i = 0; i < batchSize && count < iterations; i++) {
        this.addRandomPoint();
        count++;
      }
      
      this.animationId = requestAnimationFrame(runBatch);
    };
    
    runBatch();
  }
  
  private addRandomPoint() {
    // Generate random point in unit square [0,1] x [0,1]
    const x = Math.random();
    const y = Math.random();
    
    // Check if point is inside quarter circle
    // Distance from origin: sqrt(x² + y²)
    const distanceSquared = x * x + y * y;
    const inside = distanceSquared <= 1;
    
    // Update counters
    const total = this.totalPoints() + 1;
    const inCircle = inside ? this.pointsInCircle() + 1 : this.pointsInCircle();
    
    this.totalPoints.set(total);
    this.pointsInCircle.set(inCircle);
    
    // Calculate Pi estimate: (points in circle / total points) = π/4
    // Therefore: π ≈ 4 * (points in circle / total points)
    const piEstimate = 4 * (inCircle / total);
    this.estimatedPi.set(piEstimate);
    
    // Calculate accuracy (error percentage)
    const error = Math.abs(Math.PI - piEstimate) / Math.PI * 100;
    this.accuracy.set(100 - error);
    
    // Store point for visualization (limit to 1000 visible points)
    const currentPoints = this.points();
    if (currentPoints.length < 1000) {
      this.points.set([...currentPoints, {x, y, inside}]);
    }
  }
  
  stopSimulation() {
    this.isRunning.set(false);
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
  }
  
  resetSimulation() {
    this.stopSimulation();
    this.totalPoints.set(0);
    this.pointsInCircle.set(0);
    this.estimatedPi.set(0);
    this.accuracy.set(0);
    this.points.set([]);
  }
  
  runQuickSimulation(count: number) {
    this.resetSimulation();
    
    for (let i = 0; i < count; i++) {
      this.addRandomPoint();
    }
  }
}
