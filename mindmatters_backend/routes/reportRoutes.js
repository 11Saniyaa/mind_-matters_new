// routes/reportRoutes.js
import express from "express";
import PDFDocument from "pdfkit";
import pool from "../config/database.js";

const router = express.Router();

// Generate PDF report
router.get("/pdf", async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user info
    const [users] = await pool.query(
      "SELECT name, email, created_at FROM users WHERE id = ?",
      [userId]
    );
    const user = users[0];

    // Get analytics data
    const [entries] = await pool.query(
      "SELECT mood, mood_score, title, content, created_at FROM journal_entries WHERE user_id = ? ORDER BY created_at ASC",
      [userId]
    );

    // Calculate statistics
    const totalEntries = entries.length;
    const scoresWithValues = entries.filter(e => e.mood_score !== null && e.mood_score !== undefined);
    const averageMoodScore = scoresWithValues.length > 0
      ? scoresWithValues.reduce((sum, e) => sum + e.mood_score, 0) / scoresWithValues.length
      : 0;

    // Mood distribution
    const moodDistribution = {};
    entries.forEach(entry => {
      moodDistribution[entry.mood] = (moodDistribution[entry.mood] || 0) + 1;
    });

    const mostCommonMood = Object.entries(moodDistribution).sort((a, b) => b[1] - a[1])[0];

    // Create PDF
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 50, bottom: 50, left: 50, right: 50 }
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="mindmatters-report-${Date.now()}.pdf"`);

    // Pipe PDF to response
    doc.pipe(res);

    // Header
    doc.fontSize(24)
       .fillColor('#6366f1')
       .text('MindMatters', 50, 50, { align: 'center' });
    
    doc.fontSize(18)
       .fillColor('#1e293b')
       .text('Mental Health Report', 50, 85, { align: 'center' });

    // User Information
    doc.fontSize(12)
       .fillColor('#334155')
       .text(`Generated for: ${user.name}`, 50, 130)
       .text(`Email: ${user.email}`, 50, 150)
       .text(`Report Date: ${new Date().toLocaleDateString('en-US', { 
         year: 'numeric', 
         month: 'long', 
         day: 'numeric' 
       })}`, 50, 170);

    let yPosition = 200;

    // Summary Statistics
    doc.fontSize(16)
       .fillColor('#1e293b')
       .text('Summary Statistics', 50, yPosition);
    
    yPosition += 25;

    doc.fontSize(12)
       .fillColor('#475569')
       .text(`Total Journal Entries: ${totalEntries}`, 50, yPosition)
       .text(`Average Mood Score: ${averageMoodScore.toFixed(1)}/10`, 50, yPosition + 20)
       .text(`Most Common Mood: ${mostCommonMood ? mostCommonMood[0].charAt(0).toUpperCase() + mostCommonMood[0].slice(1).replace('-', ' ') : 'N/A'}`, 50, yPosition + 40);

    yPosition += 80;

    // Mood Distribution
    if (Object.keys(moodDistribution).length > 0) {
      doc.fontSize(16)
         .fillColor('#1e293b')
         .text('Mood Distribution', 50, yPosition);
      
      yPosition += 25;

      doc.fontSize(11)
         .fillColor('#64748b');

      Object.entries(moodDistribution)
        .sort((a, b) => b[1] - a[1])
        .forEach(([mood, count], index) => {
          const percentage = ((count / totalEntries) * 100).toFixed(1);
          const moodLabel = mood.charAt(0).toUpperCase() + mood.slice(1).replace('-', ' ');
          doc.text(`${moodLabel}: ${count} entries (${percentage}%)`, 50, yPosition);
          yPosition += 18;

          // Check if we need a new page
          if (yPosition > 700) {
            doc.addPage();
            yPosition = 50;
          }
        });

      yPosition += 20;
    }

    // Recent Entries
    if (entries.length > 0) {
      doc.fontSize(16)
         .fillColor('#1e293b')
         .text('Recent Journal Entries', 50, yPosition);
      
      yPosition += 25;

      const recentEntries = entries.slice(-10).reverse();
      
      recentEntries.forEach((entry, index) => {
        // Check if we need a new page
        if (yPosition > 700) {
          doc.addPage();
          yPosition = 50;
        }

        const entryDate = new Date(entry.created_at).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        });

        doc.fontSize(11)
           .fillColor('#1e293b')
           .text(`${entryDate} - ${entry.title || 'Untitled'}`, 50, yPosition, { underline: true });
        
        yPosition += 15;

        doc.fontSize(10)
           .fillColor('#64748b')
           .text(`Mood: ${entry.mood.charAt(0).toUpperCase() + entry.mood.slice(1).replace('-', ' ')} | Score: ${entry.mood_score || 'N/A'}/10`, 50, yPosition);
        
        yPosition += 15;

        // Truncate content if too long
        const content = entry.content.length > 200 
          ? entry.content.substring(0, 200) + '...' 
          : entry.content;
        
        doc.fontSize(9)
           .fillColor('#475569')
           .text(content, 50, yPosition, { width: 500 });
        
        yPosition += 40;
      });
    }

    // Footer
    const pageCount = doc.bufferedPageRange();
    for (let i = 0; i < pageCount.count; i++) {
      doc.switchToPage(i);
      doc.fontSize(8)
         .fillColor('#94a3b8')
         .text(
           `Page ${i + 1} of ${pageCount.count} | Generated by MindMatters`,
           50,
           doc.page.height - 30,
           { align: 'center' }
         );
    }

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error("Error generating PDF:", error);
    res.status(500).json({ message: "Failed to generate PDF report" });
  }
});

export default router;




