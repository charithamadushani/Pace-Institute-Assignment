const express = require("express");
const mongoose = require("mongoose");
const Course = require("../models/Course");

const router = express.Router();

router.get("/instructor-summary/:instructorId", async (req, res) => {
    try {

        const instructorId = new mongoose.Types.ObjectId(req.params.instructorId);

        const result = await Course.aggregate([

            // ✅ 1. MATCH (Stage Efficiency)
            {
                $match: { instructorId: instructorId }
            },

            // ✅ 2. LOOKUP enrollments
            {
                $lookup: {
                    from: "enrollments",
                    localField: "_id",
                    foreignField: "courseId",
                    as: "enrollments"
                }
            },

            // explode enrollments
            { $unwind: "$enrollments" },

            // ✅ BONUS: FACET
            {
                $facet: {

                    // ========================
                    // TOP COURSE
                    // ========================
                    topCourse: [
                        {
                            $group: {
                                _id: "$_id",
                                title: { $first: "$title" },
                                enrollCount: { $sum: 1 }
                            }
                        },
                        { $sort: { enrollCount: -1 } },
                        { $limit: 1 }
                    ],

                    // ========================
                    // REVENUE + STATS
                    // ========================
                    revenueStats: [
                        {
                            $group: {
                                _id: null,
                                totalStudents: { $sum: 1 },
                                totalGross: { $sum: "$price" },
                                averageRating: { $avg: "$enrollments.rating" }
                            }
                        },
                        {
                            $addFields: {
                                platformFee: { $multiply: ["$totalGross", 0.10] },
                                netTakeHome: { 
                                    $subtract: [
                                        "$totalGross",
                                        { $multiply: ["$totalGross", 0.10] }
                                    ]
                                }
                            }
                        }
                    ]
                }
            }
        ]);

        // Get instructor name
        const User = require("../models/User");
        const instructor = await User.findById(instructorId);

        const data = result[0];

        res.json({
            instructorName: instructor.name,
            totalStudents: data.revenueStats[0]?.totalStudents || 0,
            averageCourseRating: data.revenueStats[0]?.averageRating || 0,
            topPerformingCourse: data.topCourse[0]?.title || null,
            revenue: {
                totalGross: data.revenueStats[0]?.totalGross || 0,
                platformFee: data.revenueStats[0]?.platformFee || 0,
                netTakeHome: data.revenueStats[0]?.netTakeHome || 0
            }
        });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;