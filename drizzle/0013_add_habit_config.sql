ALTER TABLE `habit` ADD `habitOptions` text DEFAULT '{"type":"yesNo"}' NOT NULL;
UPDATE 'habit'
SET 'habitOptions' = CASE
    WHEN 'habitType' = 'measurable'
        THEN json_object('type', 'measurable', 'targetGoal', 'targetGoal')
    ELSE json_object('type', 'yesNo', 'targetGoal', 'targetGoal')
END;
